/* ============================================================
   MAGRIN CHEATS — Supabase Client & Types
   ============================================================ */
import { createClient } from '@supabase/supabase-js';

/* ---------- CONFIG (injected at build time or fetched) ---------- */
function getSupabaseConfig() {
  // 1. Try global injected by build (Vercel: NEXT_PUBLIC_*)
  if (typeof window !== 'undefined' && window.__SUPABASE_CONFIG__) {
    return window.__SUPABASE_CONFIG__;
  }
  // 2. Try meta tags (injected by vercel.json headers or HTML)
  if (typeof document !== 'undefined') {
    const urlMeta = document.querySelector('meta[name="supabase-url"]');
    const keyMeta = document.querySelector('meta[name="supabase-anon-key"]');
    if (urlMeta && keyMeta) {
      return { 
        url: urlMeta.content, 
        key: keyMeta.content,
        discordClientId: document.querySelector('meta[name="discord-client-id"]')?.content || '',
        discordPublicKey: document.querySelector('meta[name="discord-public-key"]')?.content || ''
      };
    }
  }
  // 3. Fallback to hardcoded (for local dev without build)
  return {
    url: 'https://wgkipqcgxgnhwhgjwjwu.supabase.co',
    key: 'sb_publishable_O1VdBAkOqUAX_JtzNqq4Nw_Xa65k_NU',
    discordClientId: '1576391328709742622',
    discordPublicKey: '8272cc9f64b29c10d757af7c5fee4edf4321e6dfc7e0d36ac8af4d65596fc19c'
  };
}

const config = getSupabaseConfig();

export const supabase = createClient(config.url, config.key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: { eventsPerSecond: 10 }
  }
});

/* ---------- EXPOSE CONFIG FOR DEBUG ---------- */
export const supabaseConfig = config;

/* ---------- DISCORD HELPERS ---------- */
export const discordConfig = {
  clientId: config.discordClientId,
  publicKey: config.discordPublicKey,
  oauthUrl: `https://discord.com/oauth2/authorize?client_id=${config.discordClientId}&redirect_uri=${encodeURIComponent(window.location.origin + '/api/auth/callback/discord')}&response_type=code&scope=identify+guilds.members.read`
};

/* ---------- TYPES ---------- */
export const TABLES = {
  PRODUCTS: 'products',
  PLANS: 'plans',
  METHODS: 'methods',
  REVIEWS: 'reviews',
  FAQ: 'faq',
  SITE_CONFIG: 'site_config',
  ORDERS: 'orders',
  USERS: 'users',
  BUILDS: 'builds'
};

/* ---------- HELPERS ---------- */
export async function fetchAll(table, options = {}) {
  let query = supabase.from(table).select(options.select || '*');
  if (options.order) query = query.order(options.order.column, { ascending: options.order.asc });
  if (options.filter) query = query.eq(options.filter.column, options.filter.value);
  if (options.limit) query = query.limit(options.limit);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchOne(table, id) {
  const { data, error } = await supabase.from(table).select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function upsert(table, record) {
  const { data, error } = await supabase.from(table).upsert(record).select().single();
  if (error) throw error;
  return data;
}

export async function remove(table, id) {
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw error;
  return true;
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export function onAuthChange(callback) {
  return supabase.auth.onAuthStateChange(callback);
}

export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

export async function getUser() {
  const { data } = await supabase.auth.getUser();
  return data.user;
}

/* ---------- REALTIME SUBSCRIPTIONS ---------- */
export function subscribeToTable(table, callback) {
  return supabase
    .channel(`realtime:${table}`)
    .on('postgres_changes', { event: '*', schema: 'public', table }, callback)
    .subscribe();
}

export function unsubscribe(channel) {
  supabase.removeChannel(channel);
}

/* ---------- STORAGE (IMAGES) ---------- */
export const BUCKETS = {
  PRODUCT_IMAGES: 'product-images',
  HERO_IMAGES: 'hero-images',
  REVIEW_AVATARS: 'review-avatars'
};

export async function uploadImage(bucket, path, file, options = {}) {
  const { data, error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '31536000',
    upsert: true,
    ...options
  });
  if (error) throw error;
  return data;
}

export function getPublicUrl(bucket, path) {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

export async function deleteImage(bucket, paths) {
  const { error } = await supabase.storage.from(bucket).remove(paths);
  if (error) throw error;
}