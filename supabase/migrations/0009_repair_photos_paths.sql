-- تصاور الريباراسيون هي تصاور ديال الأجهزة ديال الكليان، فالبوكي
-- ديالهم خاص (ماشي عمومي بحال ديال السلعة). يعني ما كاين حتى رابط
-- ثابت باش نسجلوه: كل مرة خاصنا نطلبو رابط موقّع كيسالي.
--
-- فاللي كنسجلو هو المسار ف الستوراج، والسمية ديال العمود خاصها
-- تقول الحقيقة. الطابلة خاوية، فما كاين ما نحافظو عليه.
alter table public.repair_photos rename column url to storage_path;

-- النسخة الصغيرة للݣاليري، باش ما نحملوش الكبار كاملين.
alter table public.repair_photos
  add column if not exists thumb_path text;

comment on column public.repair_photos.storage_path is
  'المسار ف بوكي repairs الخاص. الرابط كيتولد موقّع وقت العرض.';
comment on column public.repair_photos.thumb_path is
  'نسخة 300px لعرض الݣاليري.';
