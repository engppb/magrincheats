-- ============================================================
-- GRANTS PARA FUNCIONAR NO VERCEL (anon key)
-- Cole e execute AGORA no Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. Grant execute na RPC para anon, authenticated e service_role
grant execute on function get_active_catalog() to anon, authenticated, service_role;

-- 2. Grant select nas tabelas usadas pela RPC para anon
grant select on products to anon, authenticated;
grant select on plans to anon, authenticated;
grant select on methods to anon, authenticated;
grant select on reviews to anon, authenticated;
grant select on faq to anon, authenticated;
grant select on site_config to anon, authenticated;
grant select on licenses to anon, authenticated;
grant select on orders to anon, authenticated;

-- 3. Verificar se a função existe
select proname, prosrc, prorettype::regtype as return_type
from pg_proc 
where proname = 'get_active_catalog';

-- 4. Verificar grants
select grantee, privilege_type 
from information_schema.routine_privileges 
where routine_name = 'get_active_catalog';

-- 5. Testar a função
select * from get_active_catalog();