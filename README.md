# MAGRIN CHEATS — Loja Oficial

Site de vendas de cheats, bypass, spoofer e métodos com painel admin, integração Supabase + Vercel.

## 🚀 Stack

| Camada | Tech |
|---|---|
| **Frontend** | Vanilla JS (ES2020), CSS Custom Properties, Canvas 2D procedural |
| **Backend/API** | Vercel Serverless Functions (Node 20) |
| **Database/Auth** | Supabase (PostgreSQL + Realtime + Storage) |
| **Deploy** | Vercel (edge, preview deploys, cron jobs) |
| **CI/CD** | GitHub Actions (lint, validate, deploy) |
| **Payments** | Stripe, Mercado Pago, Crypto (webhooks) |
| **Entrega** | Discord Bot + Webhooks |

## 📁 Estrutura

```
magrin-cheats/
├── index.html              # Site público
├── admin.html              # Painel admin
├── vercel.json             # Config Vercel
├── package.json            # Scripts + deps
├── .env.example            # Template env vars
├── .env.local              # Local env (NÃO commitar)
├── supabase-schema.sql     # Schema completo
├── css/
│   ├── style.css           # Core (1200+ linhas)
│   ├── admin.css           # Painel
│   └── showcase.css        # Efeitos visuais
├── js/
│   ├── data.js             # Seed fallback
│   ├── store.js            # localStorage + auth (legacy)
│   ├── main.js             # Front-end render
│   ├── admin.js            # Painel CRUD
│   ├── showcase.js         # Engine Canvas 2D procedural
│   └── supabase-client.js  # Cliente Supabase tipado
├── api/
│   ├── catalog.js          # GET /api/catalog
│   ├── orders.js           # POST /api/orders
│   ├── verify.js           # GET /api/verify (loader)
│   ├── webhook.js          # POST /api/webhook/*
│   └── cron/
│       └── sync-builds.js  # Cron 6h
├── scripts/
│   └── seed-supabase.js    # Popula banco
├── .github/workflows/
│   └── ci.yml              # CI/CD
└── public/images/          # Assets estáticos (opcional)
```

## ⚙️ Setup Local

### 1. Clone e instale
```bash
git clone <repo>
cd magrin-cheats
npm install
```

### 2. Configure Supabase
1. Crie projeto em [supabase.com](https://supabase.com)
2. Vá em **SQL Editor** → execute `supabase-schema.sql`
3. Em **Settings → API**, copie:
   - `Project URL` → `SUPABASE_URL`
   - `anon/public key` → `SUPABASE_ANON_KEY`
   - `service_role key` → `SUPABASE_SERVICE_ROLE_KEY`
4. Em **Storage**, crie buckets: `product-images`, `hero-images`, `review-avatars` (públicos)

### 3. Variáveis de ambiente
```bash
cp .env.example .env.local
# Edite .env.local com suas chaves
```

### 4. Seed do banco
```bash
npm run db:seed
```

### 5. Dev server
```bash
npm run dev
# ou
vercel dev
```
Acesse: `http://localhost:3000` (site) | `http://localhost:3000/admin` (painel)

## 🔐 Admin Login

- **Email**: `paulinx42@icloud.com` (configure no Supabase Auth)
- **Senha**: defina via Supabase Dashboard → Authentication → Users → Invite

Ou use Discord OAuth (configure `DISCORD_CLIENT_ID/SECRET` e habilite no Supabase Auth providers).

## 🌐 Deploy Vercel

### Automático (GitHub Actions)
1. Conecte repo no [Vercel Dashboard](https://vercel.com/dashboard)
2. Adicione secrets no GitHub:
   - `VERCEL_TOKEN` (generate em vercel.com/account/tokens)
   - `VERCEL_ORG_ID` / `VERCEL_PROJECT_ID` (auto no primeiro deploy)
   - `SUPABASE_ACCESS_TOKEN` (para migrations)
   - `DISCORD_WEBHOOK_DEPLOYS` (opcional)

### Manual
```bash
vercel --prod
```

### Variáveis no Vercel (Settings → Environment Variables)
| Variável | Ambiente |
|---|---|
| `SUPABASE_URL` | Production, Preview, Development |
| `SUPABASE_ANON_KEY` | Production, Preview, Development |
| `SUPABASE_SERVICE_ROLE_KEY` | Production (apenas API routes) |
| `DISCORD_WEBHOOK_ORDERS` | Production |
| `DISCORD_WEBHOOK_BUILDS` | Production |
| `STRIPE_SECRET_KEY` | Production |
| `STRIPE_WEBHOOK_SECRET` | Production |
| `MERCADOPAGO_ACCESS_TOKEN` | Production |
| `CRON_SECRET` | Production (gere: `openssl rand -hex 32`) |
| `ADMIN_EMAILS` | Production |

## 🗄️ Supabase Schema Resumo

```sql
-- Tabelas principais
site_config      -- Config do site (single row)
products         -- Catálogo (RLS: public read active)
plans            -- Planos de assinatura
methods          -- Guias técnicos
reviews          -- Depoimentos
faq              -- Perguntas frequentes
orders           -- Pedidos (RLS: user read own)
licenses         -- Keys + HWID binding
builds           -- Versões para auto-update
audit_logs       -- Auditoria admin

-- RPC
get_active_catalog() → JSON completo pro front
```

## 🔌 API Endpoints

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/catalog` | Catálogo completo (usa RPC) |
| `POST` | `/api/orders` | Cria pedido + Discord |
| `GET` | `/api/verify?key=...&hwid=...` | Validação loader |
| `POST` | `/api/webhook/stripe` | Webhook Stripe |
| `POST` | `/api/webhook/mercadopago` | Webhook MP |
| `POST` | `/api/webhook/crypto` | Webhook Crypto |
| `GET` | `/api/cron/sync-builds` | Cron (Vercel Cron) |

## 🎮 Engine Visual (showcase.js)

Gera arte procedural por jogo via Canvas 2D:

| Jogo | Silhueta | Partículas | Background |
|---|---|---|---|
| Apex Legends | Wraith phased runner | Energy shards | Hex grid |
| Valorant | Jett/Reyna dual | Radianite crystals | Circuit traces |
| CS2 | Tactical operator | Dust motes | Crosshatch |
| Universal | Hooded hacker | Binary rain | Noise |
| FiveM | RP character | Neon flicker | City grid |
| BattlEye | Shield entity | Matrix code | Terminal |

Efeitos: parallax mouse, scanlines, vignette, chromatic aberration, glitch flash, vignette.

## 💳 Integração Pagamentos

### Stripe
1. Crie produtos/preços no Stripe Dashboard
2. Configure webhook: `https://seu-dominio.vercel.app/api/webhook/stripe`
3. Events: `checkout.session.completed`

### Mercado Pago
1. Configure notificações: `https://seu-dominio.vercel.app/api/webhook/mercadopago`
2. Events: `payment`

### Crypto (Coinbase Commerce, NOWPayments)
Configure webhook para `/api/webhook/crypto` com payload:
```json
{ "order_id": "...", "payment_id": "...", "status": "confirmed" }
```

## 🤖 Discord Bot (Entrega Automática)

1. Crie app em [Discord Developer Portal](https://discord.com/developers/applications)
2. Bot token → `DISCORD_BOT_TOKEN`
3. Permissões: `Send Messages`, `Read Message History`, `Use Application Commands`
4. Webhooks para orders/builds → `DISCORD_WEBHOOK_ORDERS`, `DISCORD_WEBHOOK_BUILDS`

## 📦 Loader (C++)

Exemplo mínimo que chama `/api/verify`:

```cpp
#include <httplib.h>
#include <nlohmann/json.hpp>

bool VerifyLicense(const std::string& key, const std::string& hwid) {
    httplib::Client cli("https://seu-dominio.vercel.app");
    auto res = cli.Get("/api/verify?key=" + key + "&hwid=" + hwid);
    
    if (res && res->status == 200) {
        auto json = nlohmann::json::parse(res->body);
        if (json["valid"].get<bool>()) {
            // Download build from json["build"]["download_url"]
            // Verify hash json["build"]["file_hash"]
            return true;
        }
    }
    return false;
}
```

## 🛠️ Scripts Disponíveis

```bash
npm run dev          # Vercel dev server
npm run build        # Build estático (no-op)
npm run lint         # ESLint
npm run format       # Prettier
npm run db:push      # Supabase migrations
npm run db:seed      # Popula banco
npm run deploy       # Vercel production deploy
```

## 🔒 Segurança

- **RLS** habilitado em todas as tabelas
- **Service role** apenas em API routes (server-side)
- **CORS** restrito nas APIs
- **Headers** de segurança via `vercel.json`
- **HWID binding** no loader
- **Rate limiting** via Vercel Edge (configurável)

## 📝 Licença

Proprietário — MAGRIN CHEATS. Uso não autorizado proibido.

---

**Desenvolvido com** ❤️ **pela equipe MAGRIN**