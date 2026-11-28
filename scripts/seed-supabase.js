// ============================================================
// MAGRIN CHEATS — Seed Script for Supabase
// Run: node scripts/seed-supabase.js
// ============================================================
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Load env
const env = {};
fs.readFileSync('.env.local', 'utf8').split('\n').forEach(line => {
  const [k, ...v] = line.split('=');
  if (k && v.length) env[k.trim()] = v.join('=').trim();
});

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
});

const DEFAULT_DATA = {
  site: {
    name: "MAGRIN CHEATS",
    short_name: "MAGRIN",
    tagline: "Cheats, bypass de anti-cheat, spoofer de HWID e métodos. Builds verificadas, entrega imediata e suporte que responde.",
    announce_text: "Build 28/11 no ar — bypass EAC v4.2 e spoofer universal atualizados. Suporte 24/7 no Discord.",
    discord_url: "https://discord.gg/magrin",
    email: "contato@magrincheats.gg",
    currency: "R$",
    accent_color: "#8b5cf6",
    accent2_color: "#22d3ee"
  },
  stats: [
    { value: "12.4k", label: "Clientes ativos" },
    { value: "98.7%", label: "Uptime das builds" },
    { value: "4.9/5", label: "Nota média" },
    { value: "< 2h", label: "Tempo de suporte" }
  ],
  products: [
    { name: "Apex Predator", game: "Apex Legends", category: "Cheat", price: 79.90, old_price: 119.90, badge: "TOP", status: "UNDETECTED", rating: 4.9, icon: "bolt", featured: true, features: ["Aimbot com humanização", "ESP / Wallhack completo", "Spoofer de HWID incluso", "Updates semanais"], images: [], showcase_config: {}, sort_order: 1 },
    { name: "Valorant Nightfall", game: "Valorant", category: "Bypass", price: 149.90, old_price: 199.90, badge: "", status: "UPDATED", rating: 4.8, icon: "shield", featured: true, features: ["Bypass Vanguard TPM", "Loader próprio", "Suporte a Win 10/11", "Reposição em 24h"], images: [], showcase_config: {}, sort_order: 2 },
    { name: "HWID Ghost", game: "Universal", category: "Spoofer", price: 89.90, old_price: null, badge: "TOP", status: "UNDETECTED", rating: 4.9, icon: "cpu", featured: true, features: ["Spoof de disco, MAC e SMBIOS", "Persistente após reboot", "Sem driver extra", "Compatível com EAC/BE"], images: [], showcase_config: {}, sort_order: 3 },
    { name: "EAC Kernel Bypass", game: "Universal", category: "Bypass", price: 179.90, old_price: null, badge: "", status: "BETA", rating: 4.7, icon: "lock", featured: true, features: ["Bypass em nível kernel", "Assinatura rotativa", "Anti-screenshot", "Canal de update dedicado"], images: [], showcase_config: {}, sort_order: 4 },
    { name: "CS2 Phantom", game: "Counter-Strike 2", category: "Cheat", price: 69.90, old_price: 99.90, badge: "", status: "UNDETECTED", rating: 4.8, icon: "eye", featured: true, features: ["Aimbot RCS + trigger", "ESP com skeleton", "Radar hack", "Configs prontas por mapa"], images: [], showcase_config: {}, sort_order: 5 },
    { name: "FiveM Reborn", game: "FiveM", category: "Cheat", price: 59.90, old_price: null, badge: "", status: "UPDATED", rating: 4.6, icon: "key", featured: true, features: ["Menu completo", "Godmode e teleport", "Spawn de veículos", "Anti-detecção de servidor"], images: [], showcase_config: {}, sort_order: 6 },
    { name: "Spoofer Pro Suite", game: "Universal", category: "Spoofer", price: 129.90, old_price: 169.90, badge: "", status: "UNDETECTED", rating: 4.9, icon: "shield", featured: false, features: ["Spoof total de hardware", "Gestão de perfis", "Rollback seguro", "Log de auditoria"], images: [], showcase_config: {}, sort_order: 7 },
    { name: "Método Manual Map", game: "Universal", category: "Método", price: 39.90, old_price: null, badge: "", status: "DISPONÍVEL", rating: 4.5, icon: "box", featured: false, features: ["PDF + vídeo passo a passo", "Resolução de imports", "TLS callbacks", "Suporte no Discord"], images: [], showcase_config: {}, sort_order: 8 },
    { name: "BattlEye Shadow", game: "Universal", category: "Bypass", price: 159.90, old_price: null, badge: "", status: "UPDATED", rating: 4.7, icon: "shield", featured: false, features: ["Bypass BattlEye 2026", "Loader criptografado", "Compatível com HVCI", "Update em até 24h"], images: [], showcase_config: {}, sort_order: 9 }
  ],
  plans: [
    { name: "SEMANAL", price: 39.90, period: "/ 7 dias", interval: "weekly", description: "Para testar a build sem compromisso.", features: ["1 produto à escolha", "Updates durante o período", "Suporte no Discord", "Sem renovação automática"], not_included: ["Acesso a métodos exclusivos", "Spoofer incluso"], highlight: false, sort_order: 1 },
    { name: "MENSAL", price: 89.90, period: "/ 30 dias", interval: "monthly", description: "O plano que a maioria escolhe.", features: ["2 produtos à escolha", "Spoofer HWID incluso", "Updates prioritários", "Suporte 24/7", "Acesso a métodos exclusivos"], not_included: [], highlight: true, sort_order: 2 },
    { name: "VITALÍCIO", price: 249.90, period: "pagamento único", interval: "lifetime", description: "Paga uma vez, usa enquanto existir build.", features: ["Catálogo completo", "Spoofer + bypass inclusos", "Todos os métodos liberados", "Updates vitalícios", "Canal VIP no Discord"], not_included: [], highlight: false, sort_order: 3 }
  ],
  methods: [
    { title: "Bypass EAC — método 2026", level: "Avançado", duration: "12 min", description: "Como o EAC enumera handles e o que precisa mudar no loader para não cair na varredura.", locked: false, content_markdown: "", video_url: "", thumbnail_url: "", sort_order: 1 },
    { title: "Spoof de SMBIOS sem driver", level: "Intermediário", duration: "9 min", description: "Cadeia de chamadas usada pelo WMI e onde o serial do disco é lido de fato.", locked: false, content_markdown: "", video_url: "", thumbnail_url: "", sort_order: 2 },
    { title: "Manual map com TLS callback", level: "Avançado", duration: "18 min", description: "Mapeamento sem LoadLibrary: relocations, imports, seções e limpeza de header.", locked: true, content_markdown: "", video_url: "", thumbnail_url: "", sort_order: 3 },
    { title: "HWID: o que o anti-cheat realmente vê", level: "Iniciante", duration: "7 min", description: "Os seis identificadores que importam e por que limpar o registro não resolve nada.", locked: true, content_markdown: "", video_url: "", thumbnail_url: "", sort_order: 4 }
  ],
  reviews: [
    { customer_name: "Vitor M.", game: "Apex Legends", stars: 5, text: "Build entregue em menos de 10 minutos depois do pagamento. Rodei duas semanas sem flag. O suporte respondeu de madrugada.", avatar_url: "", is_verified: true, is_published: true, sort_order: 1 },
    { customer_name: "Lucas R.", game: "Valorant", stars: 5, text: "O bypass do Vanguard funcionou de primeira no meu setup com TPM. Instalação explicada sem enrolação.", avatar_url: "", is_verified: true, is_published: true, sort_order: 2 },
    { customer_name: "Ana P.", game: "CS2", stars: 4, text: "Config pronta já vem boa. Só tive que ajustar o FOV, mas o Discord ajudou na hora.", avatar_url: "", is_verified: true, is_published: true, sort_order: 3 },
    { customer_name: "Diego S.", game: "FiveM", stars: 5, text: "Menu completo e estável. Já é o terceiro mês e toda atualização chega rápido.", avatar_url: "", is_verified: true, is_published: true, sort_order: 4 },
    { customer_name: "Rafael T.", game: "Universal", stars: 5, text: "O spoofer salvou minha conta depois de um ban injusto. Persistiu depois do reboot, exatamente como prometido.", avatar_url: "", is_verified: true, is_published: true, sort_order: 5 },
    { customer_name: "Bruno C.", game: "BattlEye", stars: 5, text: "Troquei de loja depois de dois bans seguidos. Aqui a build é atualizada antes do anti-cheat.", avatar_url: "", is_verified: true, is_published: true, sort_order: 6 }
  ],
  faq: [
    { question: "Como recebo o produto depois de comprar?", answer: "O checkout abre o Discord com o resumo do pedido. A key é entregue por lá após a confirmação do pagamento, normalmente em menos de 10 minutos.", category: "Entrega", sort_order: 1 },
    { question: "A build é realmente indetectável?", answer: "Nenhum cheat é 100% indetectável para sempre. O que garantimos é update em até 24h após qualquer detecção e reposição de key no período do plano.", category: "Segurança", sort_order: 2 },
    { question: "O spoofer funciona com EAC e BattlEye?", answer: "Sim. O HWID Ghost e o Spoofer Pro Suite são testados nas duas plataformas e não exigem driver adicional.", category: "Compatibilidade", sort_order: 3 },
    { question: "Preciso desativar o antivírus?", answer: "Alguns loaders são flagged por heurística. A instalação correta usa exclusão de pasta, não desativação total do AV. O tutorial cobre isso.", category: "Instalação", sort_order: 4 },
    { question: "Qual a política de reembolso?", answer: "Reembolso integral em até 24h se o produto não rodar no seu setup e o suporte não conseguir resolver. Após esse prazo, trabalhamos com reposição.", category: "Pagamento", sort_order: 5 },
    { question: "Funciona em Windows 11 com HVCI ativo?", answer: "Sim para os produtos marcados como UNDETECTED. Os marcados BETA exigem HVCI desativado e estão documentados como tal.", category: "Compatibilidade", sort_order: 6 }
  ]
};

async function seed() {
  console.log('🌱 Iniciando seed do Supabase...');

  try {
    // 1. Site Config (upsert single row)
    console.log('📝 Inserindo site_config...');
    const { error: siteErr } = await supabase
      .from('site_config')
      .upsert(DEFAULT_DATA.site)
      .select();
    if (siteErr) throw siteErr;

    // 2. Products
    console.log('📦 Inserindo products...');
    const { error: prodErr } = await supabase
      .from('products')
      .upsert(DEFAULT_DATA.products, { onConflict: 'name' });
    if (prodErr) throw prodErr;

    // 3. Plans
    console.log('📋 Inserindo plans...');
    const { error: planErr } = await supabase
      .from('plans')
      .upsert(DEFAULT_DATA.plans, { onConflict: 'name' });
    if (planErr) throw planErr;

    // 4. Methods
    console.log('📚 Inserindo methods...');
    const { error: methErr } = await supabase
      .from('methods')
      .upsert(DEFAULT_DATA.methods, { onConflict: 'title' });
    if (methErr) throw methErr;

    // 5. Reviews
    console.log('⭐ Inserindo reviews...');
    const { error: revErr } = await supabase
      .from('reviews')
      .upsert(DEFAULT_DATA.reviews, { onConflict: 'customer_name,game' });
    if (revErr) throw revErr;

    // 6. FAQ
    console.log('❓ Inserindo FAQ...');
    const { error: faqErr } = await supabase
      .from('faq')
      .upsert(DEFAULT_DATA.faq, { onConflict: 'question' });
    if (faqErr) throw faqErr;

    console.log('✅ Seed concluído com sucesso!');
    console.log('');
    console.log('Resumo:');
    console.log(`  • 1 site_config`);
    console.log(`  • ${DEFAULT_DATA.products.length} produtos`);
    console.log(`  • ${DEFAULT_DATA.plans.length} planos`);
    console.log(`  • ${DEFAULT_DATA.methods.length} métodos`);
    console.log(`  • ${DEFAULT_DATA.reviews.length} reviews`);
    console.log(`  • ${DEFAULT_DATA.faq.length} FAQ`);

  } catch (err) {
    console.error('❌ Erro no seed:', err.message);
    process.exit(1);
  }
}

seed();