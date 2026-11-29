-- ============================================================
-- MAGRIN CHEATS — Schema com DROP IF EXISTS (idempotente)
-- Execute no Supabase SQL Editor
-- ============================================================

-- Drop existing objects first (idempotent)
drop trigger if exists trigger_site_config_updated on site_config;
drop trigger if exists trigger_products_updated on products;
drop trigger if exists trigger_plans_updated on plans;
drop trigger if exists trigger_methods_updated on methods;
drop trigger if exists trigger_faq_updated on faq;
drop trigger if exists trigger_orders_updated on orders;

drop function if exists update_updated_at();
drop function if exists get_active_catalog();

drop policy if exists "Public read active products" on products;
drop policy if exists "Public read active plans" on plans;
drop policy if exists "Public read active methods" on methods;
drop policy if exists "Public read published reviews" on reviews;
drop policy if exists "Public read active faq" on faq;
drop policy if exists "Public read site config" on site_config;
drop policy if exists "Users read own orders" on orders;
drop policy if exists "Users read own licenses" on licenses;
drop policy if exists "Public read product images" on storage.objects;
drop policy if exists "Public read hero images" on storage.objects;
drop policy if exists "Public read review avatars" on storage.objects;

drop table if exists audit_logs;
drop table if exists builds;
drop table if exists licenses;
drop table if exists orders;
drop table if exists faq;
drop table if exists reviews;
drop table if exists methods;
drop table if exists plans;
drop table if exists products;
drop table if exists site_config;

drop type if exists product_category;
drop type if exists product_status;
drop type if exists plan_interval;
drop type if exists method_level;
drop type if exists order_status;

-- ============================================================
-- NOW CREATE EVERYTHING FRESH
-- ============================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ENUMS
create type product_category as enum ('Cheat', 'Bypass', 'Spoofer', 'Método');
create type product_status as enum ('UNDETECTED', 'UPDATED', 'BETA', 'DISPONÍVEL', 'DETECTED');
create type plan_interval as enum ('weekly', 'monthly', 'lifetime');
create type method_level as enum ('Iniciante', 'Intermediário', 'Avançado');
create type order_status as enum ('pending', 'paid', 'delivered', 'refunded', 'cancelled', 'test_pending');

-- TABLES
create table site_config (
  id uuid primary key default uuid_generate_v4(),
  name text not null default 'MAGRIN CHEATS',
  short_name text not null default 'MAGRIN',
  tagline text not null default 'Cheats, bypass de anti-cheat, spoofer de HWID e métodos. Builds verificadas, entrega imediata e suporte que responde.',
  announce_text text not null default 'Build atualizada — bypass EAC v4.2 e spoofer universal no ar. Suporte 24/7 no Discord.',
  discord_url text not null default 'https://discord.gg/magrin',
  email text not null default 'contato@magrincheats.gg',
  currency text not null default 'R$',
  accent_color text not null default '#8b5cf6',
  accent2_color text not null default '#22d3ee',
  hero_video_url text,
  hero_image_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table products (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  game text not null,
  category product_category not null,
  price numeric(10,2) not null default 0,
  old_price numeric(10,2),
  badge text,
  status product_status not null default 'UNDETECTED',
  rating numeric(2,1) not null default 0,
  icon text not null default 'bolt',
  featured boolean not null default false,
  features jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  showcase_config jsonb not null default '{}'::jsonb,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table plans (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  price numeric(10,2) not null default 0,
  period text not null,
  interval plan_interval not null default 'monthly',
  description text not null default '',
  features jsonb not null default '[]'::jsonb,
  not_included jsonb not null default '[]'::jsonb,
  highlight boolean not null default false,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table methods (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  level method_level not null default 'Intermediário',
  duration text not null default '10 min',
  description text not null default '',
  locked boolean not null default false,
  content_markdown text,
  video_url text,
  thumbnail_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table reviews (
  id uuid primary key default uuid_generate_v4(),
  customer_name text not null,
  game text not null,
  stars int not null check (stars between 1 and 5),
  text text not null,
  avatar_url text,
  is_verified boolean not null default false,
  is_published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz default now()
);

create table faq (
  id uuid primary key default uuid_generate_v4(),
  question text not null,
  answer text not null,
  category text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table orders (
  id uuid primary key default uuid_generate_v4(),
  customer_discord_id text,
  customer_discord_tag text,
  customer_email text,
  items jsonb not null default '[]'::jsonb,
  total_amount numeric(10,2) not null,
  currency text not null default 'BRL',
  status order_status not null default 'pending',
  payment_method text,
  is_test boolean not null default false,
  payment_id text,
  discord_message_id text,
  delivered_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table licenses (
  id uuid primary key default uuid_generate_v4(),
  order_id uuid references orders(id) on delete set null,
  product_id uuid references products(id) on delete set null,
  plan_id uuid references plans(id) on delete set null,
  license_key text not null unique,
  hwid text,
  discord_id text,
  expires_at timestamptz,
  is_active boolean not null default true,
  last_check_at timestamptz,
  created_at timestamptz default now()
);

create table builds (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete cascade,
  version text not null,
  changelog text,
  download_url text not null,
  file_hash text,
  file_size bigint,
  is_mandatory boolean not null default false,
  min_client_version text,
  released_at timestamptz default now()
);

create table audit_logs (
  id uuid primary key default uuid_generate_v4(),
  admin_id uuid references auth.users(id) on delete set null,
  action text not null,
  table_name text,
  record_id uuid,
  old_data jsonb,
  new_data jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz default now()
);

-- INDEXES
create index idx_products_category on products(category);
create index idx_products_featured on products(featured) where featured = true;
create index idx_products_active on products(is_active) where is_active = true;
create index idx_plans_active on plans(is_active) where is_active = true;
create index idx_methods_active on methods(is_active) where is_active = true;
create index idx_reviews_published on reviews(is_published) where is_published = true;
create index idx_orders_status on orders(status);
create index idx_licenses_key on licenses(license_key);
create index idx_licenses_hwid on licenses(hwid);
create index idx_builds_product on builds(product_id);

-- RLS
alter table products enable row level security;
create policy "Public read active products" on products for select using (is_active = true);

alter table plans enable row level security;
create policy "Public read active plans" on plans for select using (is_active = true);

alter table methods enable row level security;
create policy "Public read active methods" on methods for select using (is_active = true);

alter table reviews enable row level security;
create policy "Public read published reviews" on reviews for select using (is_published = true);

alter table faq enable row level security;
create policy "Public read active faq" on faq for select using (is_active = true);

alter table site_config enable row level security;
create policy "Public read site config" on site_config for select using (true);

alter table orders enable row level security;
create policy "Users read own orders" on orders for select using (auth.uid()::text = customer_discord_id or auth.jwt() ->> 'email' = customer_email);

alter table licenses enable row level security;
create policy "Users read own licenses" on licenses for select using (auth.uid()::text = discord_id);

-- TRIGGERS
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger trigger_site_config_updated before update on site_config for each row execute function update_updated_at();
create trigger trigger_products_updated before update on products for each row execute function update_updated_at();
create trigger trigger_plans_updated before update on plans for each row execute function update_updated_at();
create trigger trigger_methods_updated before update on methods for each row execute function update_updated_at();
create trigger trigger_faq_updated before update on faq for each row execute function update_updated_at();
create trigger trigger_orders_updated before update on orders for each row execute function update_updated_at();

-- STORAGE BUCKETS
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 5242880, array['image/webp','image/png','image/jpeg','image/gif']),
  ('hero-images', 'hero-images', true, 10485760, array['image/webp','image/png','image/jpeg','video/mp4','video/webm']),
  ('review-avatars', 'review-avatars', true, 1048576, array['image/webp','image/png','image/jpeg'])
on conflict (id) do nothing;

create policy "Public read product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "Public read hero images" on storage.objects for select using (bucket_id = 'hero-images');
create policy "Public read review avatars" on storage.objects for select using (bucket_id = 'review-avatars');

-- INITIAL DATA
insert into site_config (id, name, short_name, tagline, announce_text, discord_url, email, currency, accent_color, accent2_color)
values (uuid_generate_v4(), 'MAGRIN CHEATS', 'MAGRIN', 'Cheats, bypass de anti-cheat, spoofer de HWID e métodos. Builds verificadas, entrega imediata e suporte que responde.', 'Build 28/11 no ar — bypass EAC v4.2 e spoofer universal atualizados. Suporte 24/7 no Discord.', 'https://discord.gg/magrin', 'contato@magrincheats.gg', 'R$', '#8b5cf6', '#22d3ee')
on conflict do nothing;

-- RPC
create or replace function get_active_catalog()
returns jsonb language plpgsql as $$
declare
  result jsonb;
begin
  select jsonb_build_object(
    'site', (select to_jsonb(row) from (select * from site_config limit 1) row),
    'products', (select jsonb_agg(to_jsonb(p)) from (select * from products where is_active = true order by sort_order, created_at desc) p),
    'plans', (select jsonb_agg(to_jsonb(p)) from (select * from plans where is_active = true order by sort_order) p),
    'methods', (select jsonb_agg(to_jsonb(m)) from (select * from methods where is_active = true order by sort_order) m),
    'reviews', (select jsonb_agg(to_jsonb(r)) from (select * from reviews where is_published = true order by sort_order, created_at desc limit 20) r),
    'faq', (select jsonb_agg(to_jsonb(f)) from (select * from faq where is_active = true order by sort_order) f),
    'stats', jsonb_build_object(
      'customers', (select count(*) from licenses where is_active = true),
      'uptime', '98.7%',
      'rating', (select round(avg(rating)::numeric, 1) from products),
      'support_time', '< 2h'
    )
  ) into result;
  return result;
end $$;

grant execute on function get_active_catalog() to anon, authenticated;