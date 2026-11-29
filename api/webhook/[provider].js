// ============================================================
// MAGRIN CHEATS — API: Payment Webhooks
// POST /api/webhook/stripe | /api/webhook/mercadopago | /api/webhook/crypto
//
// Signature is mandatory. A provider is only accepted when its
// ENABLE_* flag is "true" AND its *_WEBHOOK_SECRET is set.
// Unsigned or misconfigured requests are rejected with 503/401
// before any database write happens.
// ============================================================
import crypto from 'node:crypto';
import { supabase } from '../lib/supabase.js';

// Raw body is required for HMAC verification.
export const config = { api: { bodyParser: false } };

const PROVIDERS = {
  stripe: {
    enabled: () => process.env.ENABLE_STRIPE === 'true',
    secret: () => process.env.STRIPE_WEBHOOK_SECRET
  },
  mercadopago: {
    enabled: () => process.env.ENABLE_MERCADOPAGO === 'true',
    secret: () => process.env.MERCADOPAGO_WEBHOOK_SECRET
  },
  crypto: {
    enabled: () => process.env.ENABLE_CRYPTO === 'true',
    secret: () => process.env.CRYPTO_WEBHOOK_SECRET
  }
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Provider via query: /api/webhook?provider=stripe
  const url = new URL(req.url, 'http://localhost');
  const provider = url.searchParams.get('provider');

  const providerConfig = PROVIDERS[provider];
  if (!providerConfig) {
    return res.status(400).json({ error: 'Unknown provider' });
  }

  // Fail closed: no flag, no secret, no webhook.
  if (!providerConfig.enabled()) {
    console.warn(`[webhook] provider ${provider} disabled (ENABLE_${provider.toUpperCase()}=false)`);
    return res.status(503).json({ error: 'Provider disabled' });
  }

  const secret = providerConfig.secret();
  if (!secret) {
    console.error(`[webhook] provider ${provider} enabled but secret is missing`);
    return res.status(503).json({ error: 'Provider secret not configured' });
  }

  let raw;
  try {
    raw = await readRawBody(req);
  } catch (e) {
    console.error(`[webhook] failed to read body for ${provider}:`, e);
    return res.status(400).json({ error: 'Unreadable body' });
  }

  let verified = false;
  try {
    if (provider === 'stripe') verified = verifyStripe(raw, req.headers['stripe-signature'], secret);
    else if (provider === 'mercadopago') verified = verifyMercadoPago(req, secret);
    else verified = verifyCrypto(raw, req.headers, secret);
  } catch (e) {
    console.error(`[webhook] signature check failed for ${provider}:`, e);
    verified = false;
  }

  if (!verified) {
    console.warn(`[webhook] rejected ${provider} request with invalid signature`);
    return res.status(401).json({ error: 'Invalid signature' });
  }

  let body;
  try {
    body = JSON.parse(raw.toString('utf8'));
  } catch {
    return res.status(400).json({ error: 'Invalid JSON' });
  }

  try {
    let orderId, status, paymentId;

    switch (provider) {
      case 'stripe': {
        if (body.type !== 'checkout.session.completed') return res.status(200).end();
        const session = body.data?.object || {};
        orderId = session.metadata?.order_id;
        paymentId = session.payment_intent;
        status = 'paid';
        break;
      }
      case 'mercadopago': {
        if (body.type !== 'payment' || body.data?.status !== 'approved') return res.status(200).end();
        orderId = body.data.metadata?.order_id;
        paymentId = body.data.id;
        status = 'paid';
        break;
      }
      case 'crypto': {
        orderId = body.order_id;
        paymentId = body.payment_id;
        status = body.status === 'confirmed' ? 'paid' : 'pending';
        break;
      }
    }

    if (!orderId) return res.status(400).json({ error: 'Missing order_id in metadata' });

    // Load first: never mutate a test order and never double-fulfill.
    const { data: existing, error: readErr } = await supabase
      .from('orders')
      .select('id, status, is_test, customer_discord_id, items, payment_method')
      .eq('id', orderId)
      .single();

    if (readErr || !existing) {
      console.warn(`[webhook] order ${orderId} not found`);
      return res.status(404).json({ error: 'Order not found' });
    }

    if (existing.is_test) {
      console.warn(`[webhook] refusing to process test order ${orderId}`);
      return res.status(409).json({ error: 'Test orders cannot be paid' });
    }

    if (existing.status === 'delivered' && status === 'paid') {
      return res.status(200).json({ success: true, idempotent: true });
    }

    const { data: order, error } = await supabase
      .from('orders')
      .update({ status, payment_id: paymentId, updated_at: new Date().toISOString() })
      .eq('id', orderId)
      .select()
      .single();

    if (error) throw error;

    if (status === 'paid' && order.status !== 'delivered') {
      await fulfillOrder(order);
    }

    return res.status(200).json({ success: true });

  } catch (err) {
    console.error(`Webhook ${provider} error:`, err);
    return res.status(500).json({ error: 'Webhook processing failed' });
  }
}

async function readRawBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return Buffer.from(req.body);
  if (req.body && typeof req.body === 'object') return Buffer.from(JSON.stringify(req.body));

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length || left.length === 0) return false;
  return crypto.timingSafeEqual(left, right);
}

function parseHeaderPairs(value) {
  const out = {};
  for (const part of String(value || '').split(',')) {
    const i = part.indexOf('=');
    if (i <= 0) continue;
    const key = part.slice(0, i).trim();
    const val = part.slice(i + 1).trim();
    if (!key) continue;
    if (key === 'v1' && out.v1) out.v1 = [].concat(out.v1, val);
    else out[key] = val;
  }
  return out;
}

function verifyStripe(raw, header, secret) {
  const parts = parseHeaderPairs(header);
  if (!parts.t || !parts.v1) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${parts.t}.${raw.toString('utf8')}`)
    .digest('hex');
  const candidates = [].concat(parts.v1);
  return candidates.some(c => safeEqual(expected, c));
}

function verifyMercadoPago(req, secret) {
  const parts = parseHeaderPairs(req.headers['x-signature']);
  if (!parts.ts || !parts.v1) return false;

  const requestId = String(req.headers['x-request-id'] || '');
  const dataId = String(req.query?.['data.id'] || req.query?.id || '');
  const manifest = `id:${dataId};request-id:${requestId};ts:${parts.ts};`;
  const expected = crypto.createHmac('sha256', secret).update(manifest).digest('hex');
  return [].concat(parts.v1).some(c => safeEqual(expected, c));
}

function verifyCrypto(raw, headers, secret) {
  // Generic scheme: header carries a hex HMAC-SHA256 of the raw body,
  // optionally prefixed with "sha256=". Adjust here for a concrete
  // provider (Coinbase Commerce, NOWPayments, ...) before enabling.
  const header =
    headers['x-signature'] ||
    headers['x-webhook-signature'] ||
    headers['x-nowpayments-sig'];
  if (!header) return false;

  const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
  const provided = String(header).replace(/^sha256=/, '').trim();
  return safeEqual(expected, provided);
}

async function fulfillOrder(order) {
  const licenses = [];

  for (const item of order.items) {
    let expiresAt = null;
    if (order.payment_method !== 'lifetime') {
      const { data: plan, error: planErr } = await supabase
        .from('plans')
        .select('interval')
        .eq('name', item.category)
        .single();

      if (!planErr && plan) {
        if (plan.interval === 'weekly') expiresAt = new Date(Date.now() + 7 * 86400000).toISOString();
        else if (plan.interval === 'monthly') expiresAt = new Date(Date.now() + 30 * 86400000).toISOString();
      }
    }

    licenses.push({
      order_id: order.id,
      product_id: item.id,
      license_key: generateLicenseKey(),
      hwid: null,
      discord_id: order.customer_discord_id,
      expires_at: expiresAt,
      is_active: true
    });
  }

  const { error: licErr } = await supabase.from('licenses').insert(licenses);
  if (licErr) throw licErr;

  await supabase
    .from('orders')
    .update({ status: 'delivered', delivered_at: new Date().toISOString() })
    .eq('id', order.id);

  await sendDeliveryDM(order, licenses);
}

function generateLicenseKey() {
  const segments = [];
  for (let i = 0; i < 4; i++) {
    segments.push(crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 6));
  }
  return `MGRN-${segments.join('-')}`;
}

async function sendDeliveryDM(order, licenses) {
  if (!process.env.DISCORD_BOT_TOKEN || !order.customer_discord_id) return;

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
