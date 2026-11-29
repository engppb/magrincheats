// ============================================================
// MAGRIN CHEATS — Server-side Supabase Client
// Server-side only, no browser dependencies
// ============================================================
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false
  }
});

// Export table names for consistency
export const TABLES = {
  PRODUCTS: 'products',
  PLANS: 'plans',
  METHODS: 'methods',
  REVIEWS: 'reviews',
  FAQ: 'faq',
  SITE_CONFIG: 'site_config',
  ORDERS: 'orders',
  USERS: 'users',
  BUILDS: 'builds',
  LICENSES: 'licenses'
};