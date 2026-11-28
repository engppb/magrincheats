// ============================================================
// MAGRIN CHEATS — CRON: Build Sync
// Runs every 6 hours via Vercel Cron
// ============================================================
import { supabase } from '../js/supabase-client.js';

export default async function handler(req, res) {
  // Verify cron secret
  const authHeader = req.headers.authorization;
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    // Fetch products that need build checks
    const { data: products } = await supabase
      .from('products')
      .select('id, name, game, category')
      .eq('is_active', true);

    const results = [];

    for (const product of products || []) {
      // In production: call your build pipeline API (GitHub Actions, Jenkins, etc.)
      // For now, simulate checking for new builds
      const newBuild = await checkForNewBuild(product);

      if (newBuild) {
        const { error } = await supabase.from('builds').insert({
          product_id: product.id,
          version: newBuild.version,
          changelog: newBuild.changelog,
          download_url: newBuild.download_url,
          file_hash: newBuild.file_hash,
          file_size: newBuild.file_size,
          is_mandatory: newBuild.is_mandatory || false,
          min_client_version: newBuild.min_client_version
        });

        if (!error) {
          results.push({ product: product.name, version: newBuild.version, action: 'created' });

          // Notify Discord
          await notifyBuildUpdate(product, newBuild);
        }
      }
    }

    return res.status(200).json({ synced: results.length, results });

  } catch (err) {
    console.error('Cron sync error:', err);
    return res.status(500).json({ error: 'Sync failed' });
  }
}

async function checkForNewBuild(product) {
  // TODO: Implement actual build checking
  // Examples:
  // - GitHub Releases API: GET /repos/{owner}/{repo}/releases/latest
  // - Your CI/CD artifact API
  // - S3/bucket listing for new files
  // - Steam/epic depot manifest check

  return null; // No new build found
}

async function notifyBuildUpdate(product, build) {
  if (!process.env.DISCORD_WEBHOOK_BUILDS) return;

  const embed = {
    title: `🔨 Nova Build: ${product.name}`,
    description: `**${product.game}** — ${product.category}`,
    fields: [
      { name: 'Versão', value: build.version, inline: true },
      { name: 'Obrigatória', value: build.is_mandatory ? '⚠️ Sim' : 'Não', inline: true }
    ],
    color: 0x8b5cf6,
    timestamp: new Date().toISOString()
  };

  await fetch(process.env.DISCORD_WEBHOOK_BUILDS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ embeds: [embed] })
  });
}