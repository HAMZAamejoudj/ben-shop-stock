-- حاجز: ماشي كل من عندو كونط هو خدام ف المحل.
--
-- السياسات كانت كتشوف غير `auth.uid() is not null` — يعني أي واحد
-- عندو JWT صالح. والتسجيل ف Supabase كان محلول للعموم والمفتاح
-- العمومي كيبان ف السورس ديال الصفحة، فأي واحد ف الدنيا كيقدر
-- يصاوب كونط ويقرا السلعة، الكليان، البيعات والريباراسيون نيشان
-- من الـAPI. لابليكاسيون كانت كتخرّجو حيت ما عندوش بروفيل، ولكن
-- هادا حاجز ف الواجهة برك: curl ما كيدوزش من الواجهة.
--
-- دابا الشرط هو: عندك صف ف profiles. يعني مول المحل هو اللي
-- كيدخّل الناس، ماشي هوما كيدخلو بوحدهم.

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $$
  select exists (select 1 from profiles where id = auth.uid())
$$;

comment on function public.is_staff() is
  'واش اللي داخل عندو بروفيل ف المحل. كونط بلا بروفيل ماشي خدام.';

revoke execute on function public.is_staff() from public;
grant execute on function public.is_staff() to authenticated;

-- كنعوضو الشرط القديم ف كل سياسة كتستعملو، بلا ما نمسّو السياسات
-- ديال is_manager() — هادوك ديجا كيشوفو ف profiles.
do $$
declare
  pol record;
  new_qual text;
  new_check text;
begin
  for pol in
    select schemaname, tablename, policyname, qual, with_check
      from pg_policies
     where schemaname = 'public'
       and (qual like '%auth.uid()%' or with_check like '%auth.uid()%')
       and coalesce(qual,'') not like '%is_manager%'
       and coalesce(with_check,'') not like '%is_manager%'
  loop
    new_qual := replace(
      replace(pol.qual, '(( SELECT auth.uid() AS uid) IS NOT NULL)', 'is_staff()'),
      '(auth.uid() IS NOT NULL)', 'is_staff()');
    new_check := replace(
      replace(pol.with_check, '(( SELECT auth.uid() AS uid) IS NOT NULL)', 'is_staff()'),
      '(auth.uid() IS NOT NULL)', 'is_staff()');

    if pol.qual is not null and pol.with_check is not null then
      execute format('alter policy %I on %I.%I using (%s) with check (%s)',
        pol.policyname, pol.schemaname, pol.tablename, new_qual, new_check);
    elsif pol.qual is not null then
      execute format('alter policy %I on %I.%I using (%s)',
        pol.policyname, pol.schemaname, pol.tablename, new_qual);
    elsif pol.with_check is not null then
      execute format('alter policy %I on %I.%I with check (%s)',
        pol.policyname, pol.schemaname, pol.tablename, new_check);
    end if;
  end loop;
end $$;

-- نفس الشي ف الستوراج: تصاور الريباراسيون هي أجهزة ديال الكليان.
alter policy "staff reads repair photos" on storage.objects
  using (bucket_id = 'repairs' and public.is_staff());
alter policy "staff uploads repair photos" on storage.objects
  with check (bucket_id = 'repairs' and public.is_staff());
alter policy "staff deletes repair photos" on storage.objects
  using (bucket_id = 'repairs' and public.is_staff());
alter policy "staff uploads product images" on storage.objects
  with check (bucket_id = 'products' and public.is_staff());
alter policy "staff updates product images" on storage.objects
  using (bucket_id = 'products' and public.is_staff());
alter policy "staff deletes product images" on storage.objects
  using (bucket_id = 'products' and public.is_staff());
