-- auth.uid() داخل سياسة RLS كتتحسب من جديد ف كل صف. ملي كتلفها ف
-- (select ...)، بوسطݣري كيحسبها مرة وحدة للطلب كامل. النتيجة بحال
-- بحال — غير السرعة هي اللي كتبدل، وكتبان بزاف ملي كتكبر الطابلة.
--
-- 64 سياسة ف 24 طابلة كانو كيعانيو من هادشي.
--
-- كنديرو التبديل على كل سياسة بنفسها بدل ما نعاودو نكتبو المنطق
-- ديالها: كناخدو النص ديال السياسة كيف هو وكنلفو فيه غير داك
-- النداء. بهاد الطريقة ما كاين حتى فرصة باش نبدلو شكون كيقدر يشوف
-- شنو.
do $$
declare
  p record;
  new_qual text;
  new_check text;
  parts text;
begin
  for p in
    select schemaname, tablename, policyname, qual, with_check
    from pg_policies
    where schemaname = 'public'
      and (qual ~ 'auth\.uid\(\)' or with_check ~ 'auth\.uid\(\)')
  loop
    new_qual := regexp_replace(p.qual, 'auth\.uid\(\)', '(select auth.uid())', 'g');
    new_check := regexp_replace(p.with_check, 'auth\.uid\(\)', '(select auth.uid())', 'g');

    parts := '';
    if new_qual is not null then
      parts := parts || ' using (' || new_qual || ')';
    end if;
    if new_check is not null then
      parts := parts || ' with check (' || new_check || ')';
    end if;

    if parts <> '' then
      execute format(
        'alter policy %I on %I.%I%s',
        p.policyname, p.schemaname, p.tablename, parts
      );
    end if;
  end loop;
end $$;
