-- =====================================================================
--  0005 : الصلاحيات على الطابلات
--
--  GRANT و RLS جوج حوايج مختالفين وخاصهم بجوج:
--    • GRANT كيقول "هاد الرول عندو الحق يمسّ هاد الطابلة"
--    • RLS كيقول "ولكن غير هاد السطور"
--  بلا GRANT، حتى السياسات ديال RLS ما كيوصلش ليهم الدور.
--
--  anon (اللي ما سيناش) ما كياخد والو — ما كيشوف حتى طابلة.
-- =====================================================================

grant usage on schema public to authenticated, service_role;

-- service_role = المفتاح السري. كيتجاوز RLS، ولكن باقي خاصو GRANT.
grant all on all tables    in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant all on all routines  in schema public to service_role;

-- authenticated = الخدامة ديال المحل. RLS هو اللي كيحدد شنو يشوفو.
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all routines in schema public to authenticated;

-- وحتى الطابلات اللي غادي نزيدو من بعد، باش ما نعاودوش هاد الخدمة
alter default privileges in schema public grant all on tables    to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant usage, select on sequences to authenticated;
