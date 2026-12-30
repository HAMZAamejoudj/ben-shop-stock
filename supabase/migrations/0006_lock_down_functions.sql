-- =====================================================================
--  0006 : سد ثقبين ف الأمان لقاهم لينتر ديال Supabase
--
--  1. Postgres كيعطي EXECUTE لـ PUBLIC أوطوماتيك ف كل فونكسيون جديد.
--     يعني anon — اللي كيستعمل المفتاح العمومي اللي كاين ف البراوزر —
--     كان يقدر يعيّط لـ checkout_sale و apply_stock_movement نيشان
--     عبر /rest/v1/rpc/… وهوما SECURITY DEFINER، يعني كيتجاوزو RLS.
--     أي واحد كان يقدر ينقص الستوك ديالك ولا يصاوب تشيكي بلا ما يسيني.
--
--  2. set_updated_at و guard_product_quantity بلا search_path ثابت.
--     شي واحد عندو الحق يصاوب schema يقدر يحط فونكسيون بنفس السمية
--     ويخلّي التريݣر يعيّط ليها هي عوض الأصلية.
--
--  هاد الملف خاصو يجي ديما من بعد 0005 — داكشي كيعطي، وهادا كيرجّع.
-- =====================================================================

revoke execute on all routines in schema public from public, anon;
alter default privileges in schema public revoke execute on routines from public;

-- الخدامة اللي سيناو وحدهم كيعيّطو ليهم
grant execute on function next_reference(text, int)  to authenticated;
grant execute on function current_role_name()        to authenticated;
grant execute on function is_manager()               to authenticated;
grant execute on function consume_repair_part(uuid)  to authenticated;
grant execute on function receive_purchase_line(uuid, int, text[]) to authenticated;
grant execute on function apply_stock_movement(
  uuid, stock_movement_type, int, text, text, numeric, text[], uuid, text
) to authenticated;
grant execute on function checkout_sale(
  jsonb, payment_method, uuid, text, text, numeric, text, numeric, uuid, text
) to authenticated;

-- فونكسيونات التريݣر ما كيتعيّط ليهم من برا أصلا
revoke execute on function set_updated_at()         from public, anon, authenticated;
revoke execute on function guard_product_quantity() from public, anon, authenticated;

alter function set_updated_at()         set search_path = public, pg_temp;
alter function guard_product_quantity() set search_path = public, pg_temp;
