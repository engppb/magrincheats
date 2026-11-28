// ============================================================
// MAGRIN CHEATS — API: License Verification (Loader endpoint)
// GET /api/verify?key=...&hwid=...&product=...
// ============================================================
import { supabase } from '../js/supabase-client.js';

export default async function handler(req, res) {
  // No CORS for loader security - same origin only
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { key, hwid, product, version } = req.query;

  if (!key || !hwid) {
    return res.status(400).json({ valid: false, error: 'Missing parameters' });
  }

  try {
    // Find license
    const { data: license, error } = await supabase
      .from('licenses')
      .select(`
        id,
        license_key,
        hwid,
        expires_at,
        is_active,
        product_id,
        plan_id,
        products!inner(name, category, status),
        plans!inner(name, interval)
      `)
      .eq('license_key', key)
      .single();

    if (error || !license) {
      return res.status(404).json({ valid: false, error: 'Licença não encontrada' });
    }

    if (!license.is_active) {
      return res.status(403).json({ valid: false, error: 'Licença desativada', code: 'DISABLED' });
    }

    // Check expiration
    if (license.expires_at && new Date(license.expires_at) < new Date()) {
      await supabase.from('licenses').update({ is_active: false }).eq('id', license.id);
      return res.status(403).json({ valid: false, error: 'Licença expirada', code: 'EXPIRED' });
    }

    // HWID binding
    if (!license.hwid) {
      // First bind
      await supabase.from('licenses').update({ hwid, last_check_at: new Date().toISOString() }).eq('id', license.id);
    } else if (license.hwid !== hwid) {
      return res.status(403).json({ valid: false, error: 'HWID não corresponde', code: 'HWID_MISMATCH' });
    } else {
      await supabase.from('licenses').update({ last_check_at: new Date().toISOString() }).eq('id', license.id);
    }

    // Check product status
    const productData = license.products;
    if (productData?.status === 'DETECTED') {
      return res.status(403).json({ valid: false, error: 'Build detectada — aguarde atualização', code: 'DETECTED' });
    }

    // Get latest build
    const { data: build } = await supabase
      .from('builds')
      .select('version, download_url, file_hash, file_size, is_mandatory, min_client_version')
      .eq('product_id', license.product_id)
      .order('released_at', { ascending: false })
      .limit(1)
      .single();

    return res.status(200).json({
      valid: true,
      license: {
        id: license.id,
        key: license.license_key,
        product: productData?.name,
        category: productData?.category,
        plan: license.plans?.name,
        expires_at: license.expires_at,
        hwid: license.hwid
      },
      build: build ? {
        version: build.version,
        download_url: build.download_url,
        file_hash: build.file_hash,
        file_size: build.file_size,
        is_mandatory: build.is_mandatory,
        min_client_version: build.min_client_version
      } : null,
      server_time: new Date().toISOString()
    });

  } catch (err) {
    console.error('Verify API error:', err);
    return res.status(500).json({ valid: false, error: 'Internal error' });
  }
}