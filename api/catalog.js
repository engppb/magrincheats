// ============================================================
// MAGRIN CHEATS — API: Public Catalog
// GET /api/catalog
// ============================================================
import { supabase } from '../js/supabase-client.js';

export default async function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Try RPC first (fastest)
    const { data, error } = await supabase.rpc('get_active_catalog');
    if (!error && data) {
      return res.status(200).json(data);
    }

    // Fallback: manual queries
    const [site, products, plans, methods, reviews, faq] = await Promise.all([
      supabase.from('site_config').select('*').limit(1).single(),
      supabase.from('products').select('*').eq('is_active', true).order('sort_order'),
      supabase.from('plans').select('*').eq('is_active', true).order('sort_order'),
      supabase.from('methods').select('*').eq('is_active', true).order('sort_order'),
      supabase.from('reviews').select('*').eq('is_published', true).order('sort_order').limit(20),
      supabase.from('faq').select('*').eq('is_active', true).order('sort_order')
    ]);

    const stats = {
      customers: (await supabase.from('licenses').select('id', { count: 'exact' }).eq('is_active', true)).count || 0,
      uptime: '98.7%',
      rating: products.data?.reduce((a, b) => a + (b.rating || 0), 0) / (products.data?.length || 1) || 0,
      support_time: '< 2h'
    };

    return res.status(200).json({
      site: site.data,
      products: products.data || [],
      plans: plans.data || [],
      methods: methods.data || [],
      reviews: reviews.data || [],
      faq: faq.data || [],
      stats
    });
  } catch (err) {
    console.error('Catalog API error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}