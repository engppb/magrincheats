/* ============================================================
   MAGRIN CHEATS — dados padrão do site
   Este objeto é a semente. O painel admin grava por cima no
   localStorage. Resetar o admin volta para cá.
   ============================================================ */
window.MAGRIN_DEFAULT = {
  site: {
    name: "MAGRIN CHEATS",
    short: "MAGRIN",
    tagline: "Cheats, bypass de anti-cheat, spoofer de HWID e métodos. Builds verificadas, entrega imediata e suporte que responde.",
    announce: "Build 28/11 no ar — bypass EAC v4.2 e spoofer universal atualizados. Suporte 24/7 no Discord.",
    discord: "https://discord.gg/magrin",
    email: "contato@magrincheats.gg",
    currency: "R$",
    accent: "#8b5cf6",
    accent2: "#22d3ee"
  },

  stats: [
    { value: "12.4k", label: "Clientes ativos" },
    { value: "98.7%", label: "Uptime das builds" },
    { value: "4.9/5", label: "Nota média" },
    { value: "< 2h", label: "Tempo de suporte" }
  ],

  products: [
    {
      id: "p1", name: "Apex Predator", game: "Apex Legends", cat: "Cheat",
      price: 79.9, old: 119.9, badge: "TOP", status: "UNDETECTED", rating: 4.9,
      icon: "bolt", featured: true,
      banner: "/assets/img-2-banner.jpg",
      images: [
        "https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/library_hero.jpg",
        "https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/capsule_616x353.jpg",
        "https://cdn.cloudflare.steamstatic.com/steam/apps/1172470/header.jpg"
      ],
      features: ["Aimbot com humanização", "ESP / Wallhack completo", "Spoofer de HWID incluso", "Updates semanais"]
    },
    {
      id: "p2", name: "Valorant Nightfall", game: "Valorant", cat: "Bypass",
      price: 149.9, old: 199.9, badge: "", status: "UPDATED", rating: 4.8,
      icon: "shield", featured: true,
      banner: "/assets/img-1-icon.jpg",
      images: [
        "https://media.valorant-api.com/agents/eb93336a-449b-9c1b-0a54-a891f7921d69/fullportrait.png",
        "https://media.valorant-api.com/agents/5f8d3a7f-467b-97f3-062c-13acf203c006/fullportrait.png",
        "https://media.valorant-api.com/agents/add6443a-41bd-e414-f6ad-e58d267f4e95/fullportrait.png"
      ],
      features: ["Bypass Vanguard TPM", "Loader próprio", "Suporte a Win 10/11", "Reposição em 24h"]
    },
    {
      id: "p3", name: "HWID Ghost", game: "Universal", cat: "Spoofer",
      price: 89.9, old: 0, badge: "TOP", status: "UNDETECTED", rating: 4.9,
      icon: "cpu", featured: true,
      banner: "/assets/img-3-texture.jpg",
      images: [
        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&q=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=1200&q=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&q=80&auto=format&fit=crop"
      ],
      features: ["Spoof de disco, MAC e SMBIOS", "Persistente após reboot", "Sem driver extra", "Compatível com EAC/BE"]
    },
    {
      id: "p4", name: "EAC Kernel Bypass", game: "Universal", cat: "Bypass",
      price: 179.9, old: 0, badge: "", status: "BETA", rating: 4.7,
      icon: "lock", featured: true,
      banner: "/assets/img-2-banner.jpg",
      images: [
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&q=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&q=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=1200&q=80&auto=format&fit=crop"
      ],
      features: ["Bypass em nível kernel", "Assinatura rotativa", "Anti-screenshot", "Canal de update dedicado"]
    },
    {
      id: "p5", name: "CS2 Phantom", game: "Counter-Strike 2", cat: "Cheat",
      price: 69.9, old: 99.9, badge: "", status: "UNDETECTED", rating: 4.8,
      icon: "eye", featured: true,
      banner: "/assets/img-1-icon.jpg",
      images: [
        "https://cdn.cloudflare.steamstatic.com/steam/apps/730/library_hero.jpg",
        "https://cdn.cloudflare.steamstatic.com/steam/apps/730/capsule_616x353.jpg",
        "https://cdn.cloudflare.steamstatic.com/steam/apps/730/header.jpg"
      ],
      features: ["Aimbot RCS + trigger", "ESP com skeleton", "Radar hack", "Configs prontas por mapa"]
    },
    {
      id: "p6", name: "FiveM Reborn", game: "FiveM", cat: "Cheat",
      price: 59.9, old: 0, badge: "", status: "UPDATED", rating: 4.6,
      icon: "key", featured: true,
      banner: "/assets/img-3-texture.jpg",
      images: [
        "https://cdn.cloudflare.steamstatic.com/steam/apps/271590/library_hero.jpg",
        "https://cdn.cloudflare.steamstatic.com/steam/apps/271590/capsule_616x353.jpg",
        "https://cdn.cloudflare.steamstatic.com/steam/apps/271590/header.jpg"
      ],
      features: ["Menu completo", "Godmode e teleport", "Spawn de veículos", "Anti-detecção de servidor"]
    },
    {
      id: "p7", name: "Spoofer Pro Suite", game: "Universal", cat: "Spoofer",
      price: 129.9, old: 169.9, badge: "", status: "UNDETECTED", rating: 4.9,
      icon: "shield", featured: false,
      images: [
        "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=1200&q=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1200&q=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80&auto=format&fit=crop"
      ],
      features: ["Spoof total de hardware", "Gestão de perfis", "Rollback seguro", "Log de auditoria"]
    },
    {
      id: "p8", name: "Método Manual Map", game: "Universal", cat: "Método",
      price: 39.9, old: 0, badge: "", status: "DISPONÍVEL", rating: 4.5,
      icon: "box", featured: false,
      images: [
        "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=1200&q=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1510511459019-5dda7724fd87?w=1200&q=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&q=80&auto=format&fit=crop"
      ],
      features: ["PDF + vídeo passo a passo", "Resolução de imports", "TLS callbacks", "Suporte no Discord"]
    },
    {
      id: "p9", name: "BattlEye Shadow", game: "Universal", cat: "Bypass",
      price: 159.9, old: 0, badge: "", status: "UPDATED", rating: 4.7,
      icon: "shield", featured: false,
      images: [
        "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=1200&q=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1607705703571-c5a8695f18f6?w=1200&q=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=1200&q=80&auto=format&fit=crop"
      ],
      features: ["Bypass BattlEye 2026", "Loader criptografado", "Compatível com HVCI", "Update em até 24h"]
    }
  ],

  plans: [
    {
      id: "pl1", name: "SEMANAL", price: 39.9, period: "/ 7 dias", highlight: false,
      desc: "Para testar a build sem compromisso.",
      features: ["1 produto à escolha", "Updates durante o período", "Suporte no Discord", "Sem renovação automática"],
      off: ["Acesso a métodos exclusivos", "Spoofer incluso"]
    },
    {
      id: "pl2", name: "MENSAL", price: 89.9, period: "/ 30 dias", highlight: true,
      desc: "O plano que a maioria escolhe.",
      features: ["2 produtos à escolha", "Spoofer HWID incluso", "Updates prioritários", "Suporte 24/7", "Acesso a métodos exclusivos"],
      off: []
    },
    {
      id: "pl3", name: "VITALÍCIO", price: 249.9, period: "pagamento único", highlight: false,
      desc: "Paga uma vez, usa enquanto existir build.",
      features: ["Catálogo completo", "Spoofer + bypass inclusos", "Todos os métodos liberados", "Updates vitalícios", "Canal VIP no Discord"],
      off: []
    }
  ],

  methods: [
    {
      id: "m1", title: "Bypass EAC — método 2026", level: "Avançado", time: "12 min",
      locked: false, desc: "Como o EAC enumera handles e o que precisa mudar no loader para não cair na varredura."
    },
    {
      id: "m2", title: "Spoof de SMBIOS sem driver", level: "Intermediário", time: "9 min",
      locked: false, desc: "Cadeia de chamadas usada pelo WMI e onde o serial do disco é lido de fato."
    },
    {
      id: "m3", title: "Manual map com TLS callback", level: "Avançado", time: "18 min",
      locked: true, desc: "Mapeamento sem LoadLibrary: relocations, imports, seções e limpeza de header."
    },
    {
      id: "m4", title: "HWID: o que o anti-cheat realmente vê", level: "Iniciante", time: "7 min",
      locked: true, desc: "Os seis identificadores que importam e por que limpar o registro não resolve nada."
    }
  ],

  reviews: [
    { id: "r1", name: "Vitor M.", game: "Apex Legends", stars: 5, text: "Build entregue em menos de 10 minutos depois do pagamento. Rodei duas semanas sem flag. O suporte respondeu de madrugada." },
    { id: "r2", name: "Lucas R.", game: "Valorant", stars: 5, text: "O bypass do Vanguard funcionou de primeira no meu setup com TPM. Instalação explicada sem enrolação." },
    { id: "r3", name: "Ana P.", game: "CS2", stars: 4, text: "Config pronta já vem boa. Só tive que ajustar o FOV, mas o Discord ajudou na hora." },
    { id: "r4", name: "Diego S.", game: "FiveM", stars: 5, text: "Menu completo e estável. Já é o terceiro mês e toda atualização chega rápido." },
    { id: "r5", name: "Rafael T.", game: "Universal", stars: 5, text: "O spoofer salvou minha conta depois de um ban injusto. Persistiu depois do reboot, exatamente como prometido." },
    { id: "r6", name: "Bruno C.", game: "BattlEye", stars: 5, text: "Troquei de loja depois de dois bans seguidos. Aqui a build é atualizada antes do anti-cheat." }
  ],

  faq: [
    { id: "f1", q: "Como recebo o produto depois de comprar?", a: "Ao clicar em \"Comprar pelo WhatsApp\", abrimos uma conversa no WhatsApp com os detalhes do seu pedido. O vendedor enviará as instruções de pagamento e, após confirmação manual, a key é entregue pelo WhatsApp ou Discord." },
    { id: "f2", q: "A build é realmente indetectável?", a: "Nenhum cheat é 100% indetectável para sempre. O que garantimos é update em até 24h após qualquer detecção e reposição de key no período do plano." },
    { id: "f3", q: "O spoofer funciona com EAC e BattlEye?", a: "Sim. O HWID Ghost e o Spoofer Pro Suite são testados nas duas plataformas e não exigem driver adicional." },
    { id: "f4", q: "Preciso desativar o antivírus?", a: "Alguns loaders são flagged por heurística. A instalação correta usa exclusão de pasta, não desativação total do AV. O tutorial cobre isso." },
    { id: "f5", q: "Qual a política de reembolso?", a: "Reembolso integral em até 24h se o produto não rodar no seu setup e o suporte não conseguir resolver. Após esse prazo, trabalhamos com reposição." },
    { id: "f6", q: "Funciona em Windows 11 com HVCI ativo?", a: "Sim para os produtos marcados como UNDETECTED. Os marcados BETA exigem HVCI desativado e estão documentados como tal." }
  ]
};
