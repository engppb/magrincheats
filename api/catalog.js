// ============================================================
// MAGRIN CHEATS — API: Catalog (Direct SQL - No RPC)
// GET /api/catalog
// ============================================================
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wgkipqcgxgnhwhgjwjwu.supabase.co';
const supabaseAnonKey = 'sb_publishable_O1VdBAkOqUAX_JtzNqq4Nw_Xa65k_NU';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Fetch all data in parallel
    const [
      { data: site, error: siteErr },
      { data: products, error: prodErr },
      { data: plans, error: plansErr },
      { data: methods, error: methodsErr },
      { data: reviews, error: reviewsErr },
      { data: faq, error: faqErr }
    ] = await Promise.all([
      supabase.from('site_config').select('*').limit(1).single(),
      supabase.from('products').select('*').eq('is_active', true).order('sort_order'),
      supabase.from('plans').select('*').eq('is_active', true).order('sort_order'),
      supabase.from('methods').select('*').eq('is_active', true).order('sort_order'),
      supabase.from('reviews').select('*').eq('is_published', true).order('sort_order').limit(20),
      supabase.from('faq').select('*').eq('is_active', true).order('sort_order')
    ]);

    if (siteErr) throw siteErr;
    if (prodErr) throw prodErr;
    if (plansErr) throw plansErr;
    if (methodsErr) throw methodsErr;
    if (reviewsErr) throw reviewsErr;
    if (faqErr) throw faqErr;

    // Calculate stats
    const { count: customerCount } = await supabase
      .from('licenses')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true);

    const avgRating = products.length > 0
      ? (products.reduce((sum, p) => sum + (p.rating || 0), 0) / products.length).toFixed(1)
      : 0;

    const stats = {
      customers: customerCount || 0,
      uptime: '98.7%',
      rating: parseFloat(avgRating),
      support_time: '< 2h'
    };

    return res.status(200).json({
      site: site || {},
      products: products || [],
      plans: plans || [],
      methods: methods || [],
      reviews: reviews || [],
      faq: faq || [],
      stats
    });

  } catch (err) {
    console.error('Catalog API error:', err);
    return res.status(500).json({ error: 'Internal server error', detail: err.message });
  }
}