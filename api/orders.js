// ============================================================
// MAGRIN CHEATS — API: Create Order (com modo teste)
// POST /api/orders
// ============================================================
import { supabase } from '../_lib/supabase.js';

function isSchemaMismatch(err) {
  if (!err) return false;
  const msg = `${err.message || ''} ${err.details || ''} ${err.hint || ''}`;
  if (err.code === '42703' && /is_test/i.test(msg)) return true;
  if (err.code === '22P02' && /test_pending/i.test(msg)) return true;
  return /column .*is_test.* does not exist/i.test(msg) ||
         /invalid input value for enum .*test_pending/i.test(msg);
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { items, customer, payment_method, is_test } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ error: 'Carrinho vazio' });
    }

    // Validate items exist and get prices from database
    const productIds = items.map(i => i.id);
    const { data: products, error: prodErr } = await supabase
      .from('products')
      .select('id, name, price, game, category, is_active')
      .in('id', productIds);

    if (prodErr) throw prodErr;

    const productMap = new Map(products.map(p => [p.id, p]));
    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const product = productMap.get(item.id);
      if (!product) {
        return res.status(400).json({ error: `Produto ${item.id} não encontrado` });
      }
      if (!product.is_active) {
        return res.status(400).json({ error: `Produto ${product.name} não está disponível` });
      }
      total += Number(product.price);
      orderItems.push({
        id: product.id,
        name: product.name,
        game: product.game,
        category: product.category,
        price: Number(product.price)
      });
    }

    const isTestMode = is_test === true || payment_method === 'test';

    // Base payload shared by both insert attempts.
    const basePayload = {
      customer_discord_id: customer?.discord_id,
      customer_discord_tag: customer?.discord_tag,
      customer_email: customer?.email,
      items: orderItems,
      total_amount: total,
      currency: 'BRL',
      status: isTestMode ? 'test_pending' : 'pending',
      payment_method: isTestMode ? 'test' : (payment_method || 'discord')
    };

    // is_test only exists after the migration; normal orders rely on the column default.
    let payload = { ...basePayload };
    if (isTestMode) payload.is_test = true;

    let { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert(payload)
      .select()
      .single();

    // Fail-open for test orders when the migration has not been applied yet.
    let schemaMigrated = true;
    if (orderErr && isTestMode && isSchemaMismatch(orderErr)) {
      schemaMigrated = false;
      console.warn('[orders] schema sem test_pending/is_test; usando fallback pending/test:', orderErr.code);
      const retry = await supabase
        .from('orders')
        .insert({ ...basePayload, status: 'pending', payment_method: 'test' })
        .select()
        .single();
      order = retry.data;
      orderErr = retry.error;
    }

    if (orderErr) throw orderErr;

    // Generate Discord message
    const isTest = isTestMode;
    const title = isTest ? '🧪 PEDIDO DE TESTE — NÃO PAGO' : '🛒 Novo Pedido';
    const discordMsg = `**${title} #${order.id.slice(0,8)}**\n` +
      `👤 ${customer?.discord_tag || customer?.email || 'Anônimo'}\n` +
      orderItems.map(i => `• ${i.name} (${i.game}) — R$ ${i.price.toFixed(2)}`).join('\n') +
      `\n💰 **Total: R$ ${total.toFixed(2)}**\n` +
      `💳 Método: ${isTest ? 'TESTE (sem pagamento)' : (payment_method || 'Discord')}\n` +
      `🕒 ${new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}` +
      (isTest ? '\n⚠️ **NÃO LIBERAR PRODUTO — NENHUM PAGAMENTO FOI FEITO**' : '');

    // Send to Discord webhook
    let webhookStatus = 'not_configured';
    if (process.env.DISCORD_WEBHOOK_ORDERS) {
      try {
        const response = await fetch(process.env.DISCORD_WEBHOOK_ORDERS, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: discordMsg })
        });
        webhookStatus = response.ok ? 'sent' : 'failed';
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Discord webhook error:', response.status, errorText);
        }
      } catch (e) {
        webhookStatus = 'error';
        console.error('Discord webhook error:', e);
      }
    }

    return res.status(201).json({
      order_id: order.id,
      total,
      is_test: isTest,
      status: order.status,
      is_test: isTest,
      schema_migration: schemaMigrated,
      discord_message: discordMsg,
      webhook_status: webhookStatus
    });

  } catch (err) {
    console.error('Order API error:', err);
    return res.status(500).json({ error: 'Erro ao criar pedido', detail: err.message });
  }
}