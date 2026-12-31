-- حاجز على العداد ديال الأرقام.
--
-- next_reference هي SECURITY DEFINER وكيقدر يناديها أي واحد
-- مسجّل من /rest/v1/rpc/next_reference. العداد ما كيرجعش لور:
-- كل نداء كيزيد واحد ويخلي ثقب دايم ف الترقيم. والقانون المغربي
-- كيطلب ترقيم متسلسل بلا ثقوب، فهادا ماشي غير إزعاج.
--
-- الدوال الأخرى (apply_stock_movement, checkout_sale) كانت محمية
-- غير بالصدفة: created_by / cashier_id عندهم مفتاح أجنبي على
-- profiles، فكونط بلا بروفيل كيطيح ب 23503. الحماية حقيقية ولكن
-- غير مباشرة. هنا كنخليوها صريحة على الأقل فين كتبان.
--
-- الجسم هو هو ديال قبل بالضبط — غير زدنا الحاجز ف اللول.
create or replace function public.next_reference(p_prefix text, p_width integer default 4)
returns text
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_year int := extract(year from now())::int;
  v_next int;
begin
  if not is_staff() then
    raise exception 'ماشي من خدامين المحل' using errcode = '42501';
  end if;

  -- ON CONFLICT ... UPDATE كيقفل السطر: جوج كيسات ف نفس الثانية
  -- كيتسناو ف الدور، وكل واحد كياخد رقم ديالو.
  insert into document_counters (prefix, year, last_value)
       values (p_prefix, v_year, 1)
  on conflict (prefix, year)
    do update set last_value = document_counters.last_value + 1
  returning last_value into v_next;

  return p_prefix || '-' || v_year || '-' || lpad(v_next::text, p_width, '0');
end $function$;
