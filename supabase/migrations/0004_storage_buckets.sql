-- =====================================================================
--  0004 : الباكيات ديال التصاور
--
--  الحد ديال الحجم محطوط ف Supabase نيت، ماشي غير ف الكود: إلا شي واحد
--  حاول يطلّع تصويرة ديال 3 ميݣا نيشان من التيليفون، Supabase هو اللي
--  كيرفضها. هكا ما كنتكلوش على اللي كيستعمل الأبليكاسيون باش يكمبريسي.
--
--  products : التصاور ديال السلعة — عمومية (كتبان ف الكاطالوݣ والتشيكي)
--  repairs  : تصاور الأجهزة ديال الكليان — مقفولة، غير اللي داخل بكونط
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('products', 'products', true,  400 * 1024, array['image/webp','image/jpeg','image/png']),
  ('repairs',  'repairs',  false, 500 * 1024, array['image/webp','image/jpeg','image/png'])
on conflict (id) do update set
  file_size_limit    = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "anyone reads product images" on storage.objects
  for select using (bucket_id = 'products');
create policy "staff uploads product images" on storage.objects
  for insert with check (bucket_id = 'products' and auth.uid() is not null);
create policy "staff updates product images" on storage.objects
  for update using (bucket_id = 'products' and auth.uid() is not null);
create policy "staff deletes product images" on storage.objects
  for delete using (bucket_id = 'products' and auth.uid() is not null);

-- repairs : غير الخدامة، حيت هادو أجهزة ديال الناس
create policy "staff reads repair photos" on storage.objects
  for select using (bucket_id = 'repairs' and auth.uid() is not null);
create policy "staff uploads repair photos" on storage.objects
  for insert with check (bucket_id = 'repairs' and auth.uid() is not null);
create policy "staff deletes repair photos" on storage.objects
  for delete using (bucket_id = 'repairs' and auth.uid() is not null);
