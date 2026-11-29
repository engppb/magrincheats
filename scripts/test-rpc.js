import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const env = {};
fs.readFileSync('.env.local', 'utf8').split('\n').forEach(line => {
  const [k, ...v] = line.split('=');
  if (k && v.length) env[k.trim()] = v.join('=').trim();
});

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
  auth: { persistSession: false }
});

const { data, error } = await supabase.rpc('get_active_catalog');
console.log('RPC data:', data ? 'OK - keys: ' + Object.keys(data).join(', ') : 'null');
console.log('RPC error:', error);