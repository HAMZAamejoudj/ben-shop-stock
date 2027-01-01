-- =====================================================================
--  0014 : دوال التعبئة
--
--  البيع كيتحسب ف الباز ماشي ف البراوزر: المجموع، الثمن ديال الشرا
--  والستوك. القفل كيمنع جوج كيسات يبيعو نفس الكارطة ف نفس الوقت.
-- =====================================================================

create or replace function recharge_stock(p_operator text, p_denom int,
  out qty bigint, out cost_c bigint)
language sql stable security definer set search_path = public as $$
  select
    coalesce((select sum(p.qty) from recharge_purchases p
               where p.operator = p_operator and p.denom = p_denom), 0)
  - coalesce((select sum(l.qty) from recharge_sale_lines l
                join recharge_sales s on s.id = l.sale_id and s.status = 'paid'
               where l.operator = p_operator and l.denom = p_denom), 0),
    (coalesce((select sum(p.total_c) from recharge_purchases p
               where p.operator = p_operator and p.denom = p_denom), 0)
  - coalesce((select sum(l.cost_c) from recharge_sale_lines l
                join recharge_sales s on s.id = l.sale_id and s.status = 'paid'
               where l.operator = p_operator and l.denom = p_denom), 0))::bigint
$$;

create or replace function recharge_record_sale(
  p_client_id   uuid,
  p_client_name text,
  p_lines       jsonb,
  p_received_c  bigint
) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_sale  uuid;
  v_line  record;
  v_stock record;
  v_total bigint;
  v_sum   bigint := 0;
begin
  if not is_staff() then
    raise exception 'ماشي من خدامين المحل' using errcode = '42501';
  end if;
  if coalesce(jsonb_array_length(p_lines), 0) = 0 then
    raise exception 'التيكي خاوي';
  end if;

  perform pg_advisory_xact_lock(hashtext('recharge_stock'));

  insert into recharge_sales (client_id, client_name, total_c, received_c)
  values (p_client_id, p_client_name, 0, p_received_c)
  returning id into v_sale;

  for v_line in
    select * from jsonb_to_recordset(p_lines)
      as x(operator text, denom int, qty int, rate_bp int, unit_c int)
  loop
    select * into v_stock from recharge_stock(v_line.operator, v_line.denom);
    if v_line.qty is null or v_line.qty <= 0 or v_line.qty > v_stock.qty then
      raise exception 'الستوك ما كافيش';
    end if;

    if v_line.denom = 0 then
      if coalesce(v_line.unit_c, 0) <= 0 then
        raise exception 'خاص ثمن لابيس';
      end if;
      v_total := v_line.unit_c::bigint * v_line.qty;
    else
      v_total := round(v_line.denom::numeric * 100 * v_line.qty
                       * (10000 - v_line.rate_bp) / 10000);
    end if;

    insert into recharge_sale_lines
      (sale_id, operator, denom, qty, rate_bp, unit_c, total_c, cost_c)
    values (
      v_sale, v_line.operator, v_line.denom, v_line.qty,
      case when v_line.denom = 0 then 0 else v_line.rate_bp end,
      case when v_line.denom = 0 then v_line.unit_c end,
      v_total,
      round(v_stock.cost_c::numeric / v_stock.qty * v_line.qty)
    );
    v_sum := v_sum + v_total;
  end loop;

  if p_received_c < v_sum then
    raise exception 'الفلوس ناقصين';
  end if;
  update recharge_sales set total_c = v_sum where id = v_sale;
  return v_sale;
end $$;

create or replace function recharge_cancel_sale(p_sale_id uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_staff() then
    raise exception 'ماشي من خدامين المحل' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtext('recharge_stock'));
  update recharge_sales set status = 'cancelled'
   where id = p_sale_id and status = 'paid';
  if not found then
    raise exception 'هاد البيعة ما كايناش ولا ديجا تلغات';
  end if;
end $$;

create or replace function recharge_delete_purchase(p_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  v_purchase recharge_purchases;
begin
  if not coalesce(is_manager(), false) then
    raise exception 'غير المسؤول يقدر يمسح الشرا' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtext('recharge_stock'));
  select * into v_purchase from recharge_purchases where id = p_id;
  if not found then
    raise exception 'هاد الشرا ما كاينش';
  end if;
  if (select qty from recharge_stock(v_purchase.operator, v_purchase.denom))
       < v_purchase.qty then
    raise exception 'ما يمكنش: شي حاجة منو تباعت';
  end if;
  delete from recharge_purchases where id = p_id;
end $$;

-- المسح والتبديل نيشان كانو يقدرو يخليو الستوك ناقص
drop policy "manager delete recharge_purchases" on recharge_purchases;
drop policy "staff update recharge_purchases" on recharge_purchases;

revoke execute on function recharge_stock(text, int) from public, anon, authenticated;
revoke execute on function recharge_record_sale(uuid, text, jsonb, bigint) from public, anon;
revoke execute on function recharge_cancel_sale(uuid) from public, anon;
revoke execute on function recharge_delete_purchase(uuid) from public, anon;
grant execute on function recharge_record_sale(uuid, text, jsonb, bigint) to authenticated;
grant execute on function recharge_cancel_sale(uuid) to authenticated;
grant execute on function recharge_delete_purchase(uuid) to authenticated;

-- apply_stock_movement() ما كتشوفش واش اللي عيط ليها خدام ف المحل
create or replace function guard_stock_movement_staff() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_staff() then
    raise exception 'ماشي من خدامين المحل' using errcode = '42501';
  end if;
  return new;
end $$;
revoke execute on function guard_stock_movement_staff() from public, anon, authenticated;
create trigger stock_movements_staff_only before insert on stock_movements
  for each row execute function guard_stock_movement_staff();
