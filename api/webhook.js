// ============================================================
// MAGRIN CHEATS — API: Payment Webhooks
// POST /api/webhook/stripe | /api/webhook/mercadopago | /api/webhook/crypto
// ============================================================
import { supabase } from '../_lib/supabase.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const provider = req.url.split('/').pop(); // stripe, mercadopago, crypto

  try {
    let orderId, status, paymentId;

    switch (provider) {
      case 'stripe': {
        const stripe = req.body;
        if (stripe.type !== 'checkout.session.completed') return res.status(200).end();
        const session = stripe.data.object;
        orderId = session.metadata?.order_id;
        paymentId = session.payment_intent;
        status = 'paid';
        break;
      }
      case 'mercadopago': {
        const mp = req.body;
        if (mp.type !== 'payment' || mp.data?.status !== 'approved') return res.status(200).end();
        orderId = mp.data.metadata?.order_id;
        paymentId = mp.data.id;
        status = 'paid';
        break;
      }
      case 'crypto': {
        // Generic crypto webhook (Coinbase Commerce, NOWPayments, etc.)
        const { order_id, payment_id, status: payStatus } = req.body;
        orderId = order_id;
        paymentId = payment_id;
        status = payStatus === 'confirmed' ? 'paid' : 'pending';
        break;
      }
      default:
        return res.status(400).json({ error: 'Unknown provider' });
    }

    if (!orderId) return res.status(400).json({ error: 'Missing order_id in metadata' });

    // Update order
    const { data: order, error } = await supabase
      .from('orders')
      .update({ status, payment_id: paymentId, updated_at: new Date().toISOString() })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;

    // If paid, generate licenses
    if (status === 'paid' && order.status !== 'delivered') {
      await fulfillOrder(order);
    }

    return res.status(200).json({ success: true });

  } catch (err) {
    console.error(`Webhook ${provider} error:`, err);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}

async function fulfillOrder(order) {
  const licenses = [];

  for (const item of order.items) {
    // Determine expiration
    let expiresAt = null;
    if (order.payment_method !== 'lifetime') {
      const { data: plan, error: planErr } = await supabase
        .from('plans')
        .select('interval')
        .eq('name', item.category)
        .single();
      
      if (!planErr && plan.data) {
        if (plan.data.interval === 'weekly') expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();
        else if (plan.data.interval === 'monthly') expiresAt = new Date(Date.now() + 30 * 86400000).toISOString();
      }
    }

    const licenseKey = generateLicenseKey();
    licenses.push({
      order_id: order.id,
      product_id: item.id,
      license_key: licenseKey,
      hwid: null, // will bind on first verify
      discord_id: order.customer_discord_id,
      expires_at: expiresAt,
      is_active: true
    });
  }

  const { error: licErr } = await supabase.from('licenses').insert(licenses);
  if (licErr) throw licErr;

  // Update order status
  await supabase.from('orders').update({ status: 'delivered', delivered_at: new Date().toISOString() }).eq('id', order.id);

  // Send Discord notification
  await sendDeliveryDM(order, licenses);
}

function generateLicenseKey() {
  const segments = [];
  for (let i = 0; i < 4; i++) {
    segments.push(Math.random().toString(36).substring(2, 8).toUpperCase());
  }
  return `MGRN-${segments.join('-')}`;
}

async function sendDeliveryDM(order, licenses) {
  if (!process.env.DISCORD_BOT_TOKEN) return;

  const msg = `✅ **Pedido Entregue #${order.id.slice(0,8)}**\n` +
    licenses.map(l => `🔑 \`${l.license_key}\` — ${l.product_id}`).join('\n') +
    `\n\nUse no loader para ativar.`;

  try {
    await fetch(`https://discord.com/api/v10/users/${order.customer_discord_id}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bot ${process.env.DISCORD_BOT_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ content: msg })
    });
  } catch (e) {
    console.error('Discord DM failed:', e);
  }
}