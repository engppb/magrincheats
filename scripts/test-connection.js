// Test script to verify Supabase connection
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const env = {};
fs.readFileSync('.env.local', 'utf8').split('\n').forEach(line => {
  const [k, ...v] = line.split('=');
  if (k && v.length) env[k.trim()] = v.join('=').trim();
});

console.log('SUPABASE_URL:', env.SUPABASE_URL);
console.log('SERVICE_ROLE_KEY:', env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 20) + '...');

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
});

const { data, error } = await supabase.from('site_config').select('*').limit(1);
console.log('data:', data);
console.log('error:', error);

// Also test if tables exist
const { data: tables, error: tablesError } = await supabase.rpc('get_active_catalog');
console.log('RPC result:', tables);
console.log('RPC error:', tablesError);