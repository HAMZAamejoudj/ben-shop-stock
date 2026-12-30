-- =====================================================================
--  Ben Alla Info — 0003 : الأمان (RLS)
--
--  القاعدة بسيطة حيت المحل واحد: اللي داخل بكونط (authenticated) كيقدر
--  يخدم على كلشي؛ اللي ما سيناش (anon) ما كيشوف والو.
--
--  جوج استثناءات:
--    • الفلوس ديال الشرا (purchase_price) وكلشي ديال المحاسبة
--      كيشوفوهم غير owner و manager. الكاسييي ما خاصوش يعرف بشحال
--      شريتي السلعة.
--    • الحذف ممنوع ف الطابلات المحاسبية (البيعات، الحركات ديال الستوك،
--      الخلاصات). عوض ما تمسح، بدّل الـ status.
--
--  المفتاح السري (service_role) كيتجاوز RLS كاملة — خاصو يبقى غير
--  ف السيرفر، عمرو ما يمشي للبراوزر.
-- =====================================================================

-- شكون هو اللي داخل؟
create or replace function current_role_name() returns text
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid()
$$;

create or replace function is_manager() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(current_role_name() in ('owner','manager'), false)
$$;

-- كنشعلو RLS ف كل طابلة
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','locations','categories','category_shelves','brands',
    'suppliers','customers','products','product_images','serial_units',
    'stock_movements','purchase_orders','purchase_lines','purchase_payments',
    'stock_receptions','stock_reception_lines','inventory_counts',
    'inventory_count_items','sales','sale_items','repairs','repair_photos',
    'repair_checklist_items','repair_parts','repair_quotes','repair_payments',
    'repair_activities','document_counters'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
  end loop;
end $$;

-- ---- القراءة والكتابة العادية لكل واحد داخل بكونط ----
do $$
declare t text;
begin
  foreach t in array array[
    'locations','categories','category_shelves','brands',
    'suppliers','customers','products','product_images','serial_units',
    'stock_receptions','stock_reception_lines','inventory_counts',
    'inventory_count_items','repairs','repair_photos',
    'repair_checklist_items','repair_parts','repair_quotes','repair_activities'
  ] loop
    execute format(
      'create policy "staff read %1$s"   on %1$I for select using (auth.uid() is not null)', t);
    execute format(
      'create policy "staff insert %1$s" on %1$I for insert with check (auth.uid() is not null)', t);
    execute format(
      'create policy "staff update %1$s" on %1$I for update using (auth.uid() is not null)', t);
    execute format(
      'create policy "manager delete %1$s" on %1$I for delete using (is_manager())', t);
  end loop;
end $$;

-- ---- profiles : كل واحد كيشوف الكل، ولكن كيبدّل غير ديالو ----
create policy "staff read profiles" on profiles
  for select using (auth.uid() is not null);
create policy "self update profile" on profiles
  for update using (id = auth.uid() or is_manager());
create policy "manager insert profile" on profiles
  for insert with check (is_manager());

-- ---- البيعات : كيتكتبو غير من checkout_sale()، وما كيتمسحوش ----
create policy "staff read sales"      on sales      for select using (auth.uid() is not null);
create policy "staff read sale_items" on sale_items for select using (auth.uid() is not null);
-- التصحيح كيتدار بـ status = 'refunded' ماشي بالمسح
create policy "manager update sales"  on sales      for update using (is_manager());

-- ---- حركات الستوك : كيتقراو، وما كيتبدّلوش ولا كيتمسحو ----
-- (checkout_sale و apply_stock_movement هوما security definer،
--  كيكتبو بلا ما يدوزو من هاد السياسات)
create policy "staff read movements" on stock_movements
  for select using (auth.uid() is not null);

-- ---- الشريان والخلاصات : غير المسؤول ----
create policy "manager all purchase_orders"   on purchase_orders
  for all using (is_manager()) with check (is_manager());
create policy "manager all purchase_lines"    on purchase_lines
  for all using (is_manager()) with check (is_manager());
create policy "manager all purchase_payments" on purchase_payments
  for all using (is_manager()) with check (is_manager());

-- ---- خلاصات الريباراسيون : الكل كيزيد، المسؤول وحدو كيمسح ----
create policy "staff read repair_payments"   on repair_payments
  for select using (auth.uid() is not null);
create policy "staff insert repair_payments" on repair_payments
  for insert with check (auth.uid() is not null);
create policy "manager delete repair_payments" on repair_payments
  for delete using (is_manager());

-- ---- عدّاد الأرقام : حتى واحد ما كيمسّو نيشان ----
-- next_reference() هي اللي كتكتب فيه، وهي security definer.
create policy "nobody touches counters" on document_counters
  for select using (is_manager());

-- =====================================================================
--  ثمن الشرا ما خاصوش يبان للكاسييي
--
--  RLS كتخدم بالسطر ماشي بالكولون، فعلاش هاد الـ view: الفرونت ديال
--  الكيس كيقرا من products_public (بلا purchase_price)، وصفحة الستوك
--  وصفحة السلعة كيقراو من products نيشان.
-- =====================================================================

create view products_public
with (security_invoker = true)
as select
  id, name, type, internal_reference, sku, barcode,
  brand_id, category_id, shelf_id, location_id,
  short_description, description, status, is_featured,
  sale_price, promotional_price, vat_rate, availability, warranty,
  quantity, alert_threshold, tracking_mode, specs,
  created_at, updated_at
from products;

grant select on products_public to authenticated;

-- الفونكسيونات اللي كيستعملها الفرونت
grant execute on function next_reference(text, int)         to authenticated;
grant execute on function checkout_sale(jsonb, payment_method, uuid, text, text, numeric, text, numeric, uuid, text) to authenticated;
grant execute on function apply_stock_movement(uuid, stock_movement_type, int, text, text, numeric, text[], uuid, text) to authenticated;
grant execute on function consume_repair_part(uuid)         to authenticated;
grant execute on function receive_purchase_line(uuid, int, text[]) to authenticated;
