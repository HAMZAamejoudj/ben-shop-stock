-- =====================================================================
--  Ben Alla Info — 0002 : الأرقام المتسلسلة، الستوك، والبيع
--
--  هادي هي اللحمة ديال الباز. ثلاث مشاكل كبار كيحلّهم هاد الملف:
--
--   1. أرقام الفاكتورات. ف المغرب خاص رقم الفاكتورة يكون متسلسل بلا
--      قفزات. الأبليكاسيون دابا كيدير Math.random() — هادشي ماشي قانوني.
--      next_reference() كيعطي الرقم اللي من بعد، واحد بواحد، وما كيعطيش
--      نفس الرقم جوج مرات حتى إلا جاو جوج كيسات ف نفس اللحظة.
--
--   2. الستوك. products.quantity ما خاصوش يتبدّل بيد. apply_stock_movement()
--      هي الوحيدة اللي كتبدّلو، وكتقيّد السبب ف stock_movements ف نفس
--      الوقت. كاين trigger كيمنع أي UPDATE آخر عليه.
--
--   3. البيعة. checkout_sale() كتدير كلشي ف transaction وحدة: التشيكي،
--      السطور، ونقصان الستوك. إلا طاحت شي حاجة ف الوسط، كلشي كيرجع
--      لور — ما كاينش تشيكي بلا ستوك ولا ستوك بلا تشيكي.
-- =====================================================================

-- ===================== updated_at أوطوماتيك =====================

create or replace function set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger products_touch        before update on products
  for each row execute function set_updated_at();
create trigger customers_touch       before update on customers
  for each row execute function set_updated_at();
create trigger suppliers_touch       before update on suppliers
  for each row execute function set_updated_at();
create trigger purchase_orders_touch before update on purchase_orders
  for each row execute function set_updated_at();
create trigger repairs_touch         before update on repairs
  for each row execute function set_updated_at();

-- ================== 1. الأرقام المتسلسلة ==================

create table document_counters (
  prefix     text not null,              -- VTE, TCK, OR, BC, REC, INV
  year       int  not null,
  last_value int  not null default 0,
  primary key (prefix, year)
);
comment on table document_counters is
  'عدّاد لكل نوع ديال وثيقة ولكل عام. خاصو يبقى متسلسل بلا قفزات.';

create or replace function next_reference(p_prefix text, p_width int default 4)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_year int := extract(year from now())::int;
  v_next int;
begin
  -- ON CONFLICT ... UPDATE كيقفل السطر: جوج كيسات ف نفس الثانية
  -- كيتسناو ف الدور، وكل واحد كياخد رقم ديالو.
  insert into document_counters (prefix, year, last_value)
       values (p_prefix, v_year, 1)
  on conflict (prefix, year)
    do update set last_value = document_counters.last_value + 1
  returning last_value into v_next;

  return p_prefix || '-' || v_year || '-' || lpad(v_next::text, p_width, '0');
end $$;

-- ===================== 2. حركات الستوك =====================

-- الحارس: ما كاين حتى واحد كيبدّل quantity بلا ما يدوز من الفونكسيون.
create or replace function guard_product_quantity() returns trigger
language plpgsql as $$
begin
  if new.quantity is distinct from old.quantity
     and coalesce(current_setting('app.stock_ctx', true), '') <> 'on' then
    raise exception
      'ما تبدّلش products.quantity نيشان — استعمل apply_stock_movement()';
  end if;
  return new;
end $$;

create trigger products_quantity_guard before update on products
  for each row execute function guard_product_quantity();

create or replace function apply_stock_movement(
  p_product_id  uuid,
  p_type        stock_movement_type,
  p_delta       int,                       -- + دخول، - خروج
  p_reason      text default '',
  p_reference   text default null,
  p_unit_cost   numeric default null,
  p_serials     text[] default '{}',
  p_location_id uuid default null,
  p_notes       text default null
) returns stock_movements
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prev int;
  v_new  int;
  v_cost numeric(12,2);
  v_row  stock_movements;
begin
  if p_delta = 0 then
    raise exception 'الحركة ديال الستوك ما تقدرش تكون 0';
  end if;

  -- FOR UPDATE كيقفل السلعة: جوج بيعات ديال آخر وحدة ما يمرّوش بجوج.
  select quantity, coalesce(p_unit_cost, purchase_price)
    into v_prev, v_cost
    from products
   where id = p_product_id
     for update;

  if not found then
    raise exception 'هاد السلعة ما كايناش: %', p_product_id;
  end if;

  v_new := v_prev + p_delta;

  if v_new < 0 then
    raise exception
      'ما كافيش ف الستوك: كاين % وبغيتي تحيّد %', v_prev, abs(p_delta);
  end if;

  perform set_config('app.stock_ctx', 'on', true);  -- true = غير ف هاد الـ transaction
  update products set quantity = v_new where id = p_product_id;
  perform set_config('app.stock_ctx', '', true);

  insert into stock_movements (
    product_id, type, quantity_delta, previous_quantity, new_quantity,
    unit_cost, total_cost_delta, reason, reference, serials,
    location_id, notes, created_by
  ) values (
    p_product_id, p_type, p_delta, v_prev, v_new,
    v_cost, v_cost * p_delta, p_reason, p_reference, p_serials,
    p_location_id, p_notes, auth.uid()
  ) returning * into v_row;

  return v_row;
end $$;

-- ======================= 3. البيعة ف الكيس =======================

-- p_items: jsonb array. كل عنصر:
--   { "product_id": "...", "quantity": 2, "unit_price_ttc": 799.00,
--     "discount_amount": 0, "serial_number": null }
-- الباقي (الاسم، SKU، الضريبة، الݣارانتي) كيتجاب من الطابلة ديال السلعة،
-- باش التشيكي يبقى صحيح حتى إلا الفرونت صيفط شي حاجة ناقصة.
create or replace function checkout_sale(
  p_items           jsonb,
  p_payment_method  payment_method,
  p_customer_id     uuid    default null,
  p_customer_name   text    default null,
  p_customer_phone  text    default null,
  p_cash_received   numeric default null,
  p_payment_reference text  default null,
  p_cart_discount   numeric default 0,
  p_location_id     uuid    default null,
  p_notes           text    default null
) returns sales
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sale       sales;
  v_item       jsonb;
  v_product    products;
  v_qty        int;
  v_unit_ttc   numeric(12,2);
  v_disc       numeric(12,2);
  v_line_ttc   numeric(12,2);
  v_line_ht    numeric(12,2);
  v_line_vat   numeric(12,2);
  v_sub_ht     numeric(12,2) := 0;
  v_sum_vat    numeric(12,2) := 0;
  v_sum_ttc    numeric(12,2) := 0;
  v_sum_disc   numeric(12,2) := 0;
  v_sum_qty    int := 0;
  v_cashier    text;
  v_serial     text;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'التشيكي خاوي';
  end if;

  select coalesce(short_name, full_name) into v_cashier
    from profiles where id = auth.uid();

  insert into sales (
    reference, receipt_number, customer_id, customer_name, customer_phone,
    cashier_id, cashier_name, location_id, payment_method,
    cash_received, payment_reference, notes
  ) values (
    next_reference('VTE'), next_reference('TCK'),
    p_customer_id,
    coalesce(p_customer_name, 'كليان عابر'),
    p_customer_phone,
    auth.uid(), coalesce(v_cashier, 'ماشي معروف'), p_location_id,
    p_payment_method, p_cash_received, p_payment_reference, p_notes
  ) returning * into v_sale;

  for v_item in select * from jsonb_array_elements(p_items) loop
    select * into v_product
      from products
     where id = (v_item->>'product_id')::uuid;

    if not found then
      raise exception 'سلعة ما كايناش ف التشيكي: %', v_item->>'product_id';
    end if;

    v_qty      := (v_item->>'quantity')::int;
    v_unit_ttc := (v_item->>'unit_price_ttc')::numeric;
    v_disc     := coalesce((v_item->>'discount_amount')::numeric, 0);
    v_serial   := nullif(v_item->>'serial_number', '');

    if v_qty <= 0 then
      raise exception 'الكمية خاصها تكون كثر من 0 ف: %', v_product.name;
    end if;

    v_line_ttc := (v_unit_ttc * v_qty) - v_disc;
    -- الثمن مكتوب بالضريبة، فكنرجعو للثمن بلا ضريبة
    v_line_ht  := round(v_line_ttc / (1 + v_product.vat_rate / 100), 2);
    v_line_vat := v_line_ttc - v_line_ht;

    insert into sale_items (
      sale_id, product_id, name, sku, barcode, category_name,
      quantity, unit_price_ttc, unit_price_ht, vat_rate,
      discount_amount, total_ht, total_vat, total_ttc,
      serial_number, warranty
    ) values (
      v_sale.id, v_product.id, v_product.name, v_product.sku,
      v_product.barcode,
      (select name from categories where id = v_product.category_id),
      v_qty, v_unit_ttc,
      round(v_unit_ttc / (1 + v_product.vat_rate / 100), 2),
      v_product.vat_rate, v_disc, v_line_ht, v_line_vat, v_line_ttc,
      v_serial, v_product.warranty
    );

    -- هنا كينقص الستوك. إلا ما كافيش، كلشي كيرجع لور.
    perform apply_stock_movement(
      v_product.id, 'SALE_POS', -v_qty,
      'تباعت للكليان، وتحيدات من الستوك أوطوماتيك',
      v_sale.receipt_number, v_product.purchase_price,
      case when v_serial is null then '{}'::text[] else array[v_serial] end,
      p_location_id
    );

    if v_serial is not null then
      update serial_units set status = 'sold'
       where product_id = v_product.id and serial_number = v_serial;
    end if;

    v_sub_ht   := v_sub_ht   + v_line_ht;
    v_sum_vat  := v_sum_vat  + v_line_vat;
    v_sum_ttc  := v_sum_ttc  + v_line_ttc;
    v_sum_disc := v_sum_disc + v_disc;
    v_sum_qty  := v_sum_qty  + v_qty;
  end loop;

  v_sum_ttc  := v_sum_ttc - p_cart_discount;
  v_sum_disc := v_sum_disc + p_cart_discount;

  update sales set
    subtotal_ht     = v_sub_ht,
    total_vat       = v_sum_vat,
    discount_amount = v_sum_disc,
    total_ttc       = v_sum_ttc,
    total_quantity  = v_sum_qty,
    change_given    = case when p_cash_received is null then null
                           else p_cash_received - v_sum_ttc end
  where id = v_sale.id
  returning * into v_sale;

  return v_sale;
end $$;

-- ================== 4. القطعة ديال الريباراسيون ==================

create or replace function consume_repair_part(p_part_id uuid)
returns repair_parts
language plpgsql
security definer
set search_path = public
as $$
declare
  v_part   repair_parts;
  v_repair text;
  v_mv     stock_movements;
begin
  select * into v_part from repair_parts where id = p_part_id for update;
  if not found then
    raise exception 'هاد القطعة ما كايناش';
  end if;
  if v_part.status = 'used' then
    raise exception 'هاد القطعة ديجا تحسبات';
  end if;

  select repair_number into v_repair from repairs where id = v_part.repair_id;

  v_mv := apply_stock_movement(
    v_part.product_id, 'REPAIR_PART_OUT', -v_part.quantity,
    'تستعملات ف ريباراسيون', v_repair, v_part.unit_cost
  );

  update repair_parts
     set status = 'used', consumed_at = now(), movement_id = v_mv.id
   where id = p_part_id
  returning * into v_part;

  return v_part;
end $$;

-- ================= 5. توصال السلعة من الفورنيسور =================

create or replace function receive_purchase_line(
  p_line_id uuid,
  p_quantity int,
  p_serials text[] default '{}'
) returns purchase_lines
language plpgsql
security definer
set search_path = public
as $$
declare
  v_line  purchase_lines;
  v_order purchase_orders;
  v_left  int;
begin
  select * into v_line from purchase_lines where id = p_line_id for update;
  if not found then
    raise exception 'هاد السطر ما كاينش ف الكوموند';
  end if;

  v_left := v_line.quantity_ordered - v_line.quantity_received;
  if p_quantity <= 0 or p_quantity > v_left then
    raise exception 'باقي غير % وبغيتي تدخّل %', v_left, p_quantity;
  end if;

  select * into v_order from purchase_orders where id = v_line.order_id;

  perform apply_stock_movement(
    v_line.product_id, 'PURCHASE_RECEIPT', p_quantity,
    'وصلات من الفورنيسور', v_order.reference, v_line.unit_cost, p_serials
  );

  update purchase_lines
     set quantity_received = quantity_received + p_quantity
   where id = p_line_id
  returning * into v_line;

  -- الحالة ديال الكوموند كتبدّل وحدها على حساب اللي وصل
  update purchase_orders o set
    status = case
      when not exists (
        select 1 from purchase_lines l
         where l.order_id = o.id and l.quantity_received < l.quantity_ordered
      ) then 'received'::purchase_status
      else 'partial'::purchase_status
    end,
    received_date = case
      when not exists (
        select 1 from purchase_lines l
         where l.order_id = o.id and l.quantity_received < l.quantity_ordered
      ) then current_date
      else o.received_date
    end
  where o.id = v_line.order_id;

  return v_line;
end $$;
