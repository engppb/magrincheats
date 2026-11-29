-- ============================================================
-- MAGRIN CHEATS — Migration: test orders
-- Run in Supabase Dashboard > SQL Editor.
-- Idempotent: safe to run more than once.
-- ============================================================

-- 1. new enum value for test orders
alter type order_status add value if not exists 'test_pending';

-- 2. flag column used by /api/orders
alter table orders add column if not exists is_test boolean not null default false;

-- 3. index for admin filtering
create index if not exists orders_is_test_idx on orders (is_test) where is_test = true;

-- 4. verification
select
  exists (
    select 1 from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    where t.typname = 'order_status' and e.enumlabel = 'test_pending'
  ) as enum_ok,
  exists (
    select 1 from information_schema.columns
    where table_name = 'orders' and column_name = 'is_test'
  ) as column_ok;
