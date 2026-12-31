-- تفريغ داطا التجربة قبل البرودكسيون.
--
-- كيبقى: السلعة، التصاور ديالها، الكاتيجوري، المارك، والكونط ديال
-- مول المحل. كلشي آخر كيمشي، والستوك كيرجع للصفر باش المحل يبدا
-- من بلاصة نظيفة ويدخل الكميات الحقيقية بيدو.
--
-- الترتيب مهم: purchase_orders قبل suppliers (RESTRICT)،
-- و category_shelves بوحدها حيت الكاتيجوري كتبقى.
delete from purchase_payments;
delete from purchase_lines;
delete from purchase_orders;
delete from stock_reception_lines;
delete from stock_receptions;
delete from inventory_count_items;
delete from inventory_counts;
delete from repair_photos;
delete from repair_parts;
delete from repair_payments;
delete from repair_quotes;
delete from repair_checklist_items;
delete from repair_activities;
delete from repairs;
delete from sale_items;
delete from sales;
delete from customers;
delete from stock_movements;
delete from serial_units;
delete from suppliers;
delete from category_shelves;
delete from locations;

-- الستوك للصفر. كاين trigger كيرفض الكتابة المباشرة ف quantity —
-- هادا هو المنفذ المقصود ديالو، وهو محدود بهاد العملية برك.
select set_config('app.stock_ctx', 'on', true);
update products set quantity = 0 where quantity <> 0;

-- الترقيم كيبدا من 1: أول بيعة حقيقية تولي VTE-<عام>-0001.
delete from document_counters;
