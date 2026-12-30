-- سطر البيعة خاصو يحتافظ بثمن الشرا ديالو.
--
-- قبل هادشي، الهامش كان كيتحسب بـ products.purchase_price ديال دابا.
-- غير إلا تبدّل ثمن الشرا — ولا، أسوأ، إلا تعاود استعمل نفس الـ id
-- لسلعة أخرى — التقارير القديمة كيعطيو أرقام ما عندهومش معنى.
-- النسخة ديال الثمن مع السطر كتسد هاد الباب نهائياً.

alter table sale_items
  add column if not exists unit_cost_ht numeric(12,2);

comment on column sale_items.unit_cost_ht is
  'ثمن الشرا ديال الوحدة ف اللحظة ديال البيع. null = بيعة قديمة قبل ما نزيدو هاد الحقل.';

-- البيعات القدام كنعمروهم بثمن الشرا ديال دابا: تقريبي، ولكن أحسن من
-- والو. البيعات الجديدة كيتقيّد فيهم الثمن الصحيح.
update sale_items si
   set unit_cost_ht = p.purchase_price
  from products p
 where si.product_id = p.id
   and si.unit_cost_ht is null;

-- ونفس الفونكسيون ديال 0002، بلا حتى تبديل آخر غير هادا.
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
      quantity, unit_price_ttc, unit_price_ht, unit_cost_ht, vat_rate,
      discount_amount, total_ht, total_vat, total_ttc,
      serial_number, warranty
    ) values (
      v_sale.id, v_product.id, v_product.name, v_product.sku,
      v_product.barcode,
      (select name from categories where id = v_product.category_id),
      v_qty, v_unit_ttc,
      round(v_unit_ttc / (1 + v_product.vat_rate / 100), 2),
      -- نسخة ديال ثمن الشرا ف اللحظة ديال البيع
      v_product.purchase_price,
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

-- الصلاحيات ما كيتورثوش ملي كتعاود تعرّف شي فونكسيون، فكنعاودو نحطوهم
-- بحال ما كانو ف 0006.
revoke execute on function checkout_sale(
  jsonb, payment_method, uuid, text, text, numeric, text, numeric, uuid, text
) from public, anon;
grant execute on function checkout_sale(
  jsonb, payment_method, uuid, text, text, numeric, text, numeric, uuid, text
) to authenticated;
