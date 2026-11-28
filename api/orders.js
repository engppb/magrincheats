// ============================================================
// MAGRIN CHEATS — API: Create Order
// POST /api/orders
// ============================================================
import { supabase } from '../js/supabase-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { items, customer, payment_method } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ error: 'Carrinho vazio' });
    }

    // Validate items exist and get prices
    const productIds = items.map(i => i.id);
    const { data: products, error: prodErr } = await supabase
      .from('products')
      .select('id, name, price, game, category')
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
      total += Number(product.price);
      orderItems.push({
        id: product.id,
        name: product.name,
        game: product.game,
        category: product.category,
        price: Number(product.price)
      });
    }

    // Create order
    const { data: order, error: orderErr } = await supabase
      .from('orders')
      .insert({
        customer_discord_id: customer?.discord_id,
        customer_discord_tag: customer?.discord_tag,
        customer_email: customer?.email,
        items: orderItems,
        total_amount: total,
        currency: 'BRL',
        status: 'pending',
        payment_method: payment_method || 'discord'
      })
      .select()
      .single();

    if (orderErr) throw orderErr;

    // Generate Discord message for manual processing
    const discordMsg = `🛒 **Novo Pedido #${order.id.slice(0,8)}**\n` +
      `👤 ${customer?.discord_tag || customer?.email || 'Anônimo'}\n` +
      orderItems.map(i => `• ${i.name} (${i.game}) — R$ ${i.price.toFixed(2)}`).join('\n') +
      `\n💰 **Total: R$ ${total.toFixed(2)}**\n` +
      `💳 Método: ${payment_method || 'Discord'}`;

    return res.status(201).json({
      order_id: order.id,
      total,
      discord_message: discordMsg,
      discord_webhook_url: process.env.DISCORD_WEBHOOK_ORDERS
    });

  } catch (err) {
    console.error('Order API error:', err);
    return res.status(500).json({ error: 'Erro ao criar pedido' });
  }
}