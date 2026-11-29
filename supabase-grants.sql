-- ============================================================
-- MAGRIN CHEATS — Grants for service_role
-- Execute no Supabase SQL Editor APÓS o schema
-- ============================================================

-- Grant all privileges on all tables to service_role
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant all on all functions in schema public to service_role;

-- Also grant to anon and authenticated for public read (already in schema but re-confirm)
grant select on site_config to anon, authenticated;
grant select on products to anon, authenticated;
grant select on plans to anon, authenticated;
grant select on methods to anon, authenticated;
grant select on reviews to anon, authenticated;
grant select on faq to anon, authenticated;

-- Grant execute on RPC
grant execute on function get_active_catalog() to anon, authenticated, service_role;