-- =====================================================================
--  Ben Alla Info — السكيما ديال الباز
--  0001 : الأنواع والطابلات
--
--  الترتيب:
--    1. الأنواع (enums)
--    2. الناس والبلايص : profiles, locations
--    3. الكاطالوݣ        : categories, shelves, brands
--    4. الشركا          : suppliers, customers
--    5. السلعة          : products, product_images, serial_units
--    6. الستوك          : stock_movements
--    7. الشريان         : purchase_orders + lines + payments
--    8. التوصال         : stock_receptions + lines
--    9. الإحصا          : inventory_counts + items
--   10. البيع           : sales + sale_items
--   11. الريباراسيون    : repairs + 6 طابلات معاها
--
--  قواعد ماشيين عليها:
--    • كل طابلة عندها id ديال نوع uuid، والرقم اللي كيشوف الكليان
--      (VTE-2026-0142, OR-4588, BC-2026-0001) كولون آخر unique.
--    • الفلوس كلها numeric(12,2) — ماشي float. float كيضيّع السنتيمات.
--    • الوقت كامل timestamptz.
--    • ما كاين حتى حذف حقيقي ف الحوايج المحاسبية: كاين status عوض DELETE.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ============================ 1. الأنواع ============================

create type product_type as enum (
  'laptop','desktop','smartphone','tablet','console',
  'component','accessory','scooter','other'
);
create type product_status   as enum ('active','inactive','draft','archived');
create type tracking_mode    as enum ('quantity','serial');
create type availability_t   as enum ('in_stock','on_order');

create type supplier_kind    as enum ('grossiste','importateur','constructeur','particulier');
create type payment_terms    as enum ('comptant','15j','30j','60j');
create type customer_kind    as enum ('particulier','entreprise');

create type stock_movement_type as enum (
  'INITIAL_STOCK','PURCHASE_RECEIPT','MANUAL_IN','MANUAL_OUT','ADJUSTMENT',
  'RETURN_IN','DAMAGE_OUT','SALE_POS','REPAIR_PART','REPAIR_PART_OUT'
);
create type serial_status    as enum ('in_stock','sold','defective','in_repair');

create type purchase_status  as enum ('draft','ordered','partial','received','cancelled');
create type purchase_method  as enum ('cash','virement','cheque','traite');

create type sale_status      as enum ('completed','refunded','cancelled');
create type payment_method   as enum ('cash','card','transfer');

create type repair_status as enum (
  'received','diagnosis','pending_quote','waiting_parts',
  'in_progress','ready','delivered','cancelled'
);
create type repair_priority as enum ('low','normal','urgent');
create type device_type as enum (
  'smartphone','laptop','desktop','gaming_pc','console','tablet','scooter','other'
);
create type quote_status      as enum ('draft','pending_approval','approved','rejected','superseded');
create type part_usage_status as enum ('planned','reserved','used');
create type repair_payment_kind as enum ('deposit','partial','final');

create type count_status as enum ('draft','in_progress','pending_approval','completed');

-- ===================== 2. الناس والبلايص =====================

-- شكون خدّام ف المحل. مربوطة بـ auth.users ديال Supabase.
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  short_name  text not null,                    -- "Yassine B." اللي كيتكتب ف التشيكي
  role        text not null default 'cashier'
              check (role in ('owner','manager','cashier','technician')),
  phone       text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);
comment on table profiles is 'الخدامة ديال المحل. كل واحد عندو كونط ف auth.users.';

-- فين كتبقى السلعة: المحل الكبير، الفيترين، المخزن ديال اللور…
create table locations (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- ======================== 3. الكاطالوݣ ========================

create table categories (
  id         uuid primary key default gen_random_uuid(),
  name       text not null unique,
  sort_order int  not null default 0,
  created_at timestamptz not null default now()
);

-- الرايونات اللي داخل الكاتيݣوري
create table category_shelves (
  id          uuid primary key default gen_random_uuid(),
  category_id uuid not null references categories(id) on delete cascade,
  name        text not null,
  sort_order  int  not null default 0,
  unique (category_id, name)
);

create table brands (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  category_id uuid references categories(id) on delete set null,
  logo_url    text,
  created_at  timestamptz not null default now()
);

-- ========================= 4. الشركا =========================

create table suppliers (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique,
  kind          supplier_kind not null default 'grossiste',
  contact_name  text,
  phone         text not null,
  email         text,
  city          text,
  address       text,
  ice           text,                 -- Identifiant Commun de l'Entreprise
  payment_terms payment_terms not null default 'comptant',
  notes         text,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table customers (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  phone      text not null,
  email      text,
  kind       customer_kind not null default 'particulier',
  city       text,
  address    text,
  ice        text,
  notes      text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- جوج كليان بنفس النمرة = غلط. هادي هي اللي كتمنع التكرار.
  constraint customers_phone_unique unique (phone)
);

-- ========================= 5. السلعة =========================

create table products (
  id                  uuid primary key default gen_random_uuid(),
  name                text not null,
  type                product_type not null default 'other',
  internal_reference  text not null unique,
  sku                 text not null unique,
  barcode             text unique,          -- الكود بار اللي ف الكارطونة
  brand_id            uuid references brands(id)     on delete set null,
  category_id         uuid references categories(id) on delete restrict,
  shelf_id            uuid references category_shelves(id) on delete set null,
  supplier_id         uuid references suppliers(id)  on delete set null,
  location_id         uuid references locations(id)  on delete set null,

  short_description   text not null default '',
  description         text not null default '',
  status              product_status not null default 'active',
  is_featured         boolean not null default false,

  -- الفلوس: الشرا بلا ضريبة، البيع بالضريبة (هكا كيخدم المحل)
  purchase_price      numeric(12,2) not null default 0 check (purchase_price >= 0),
  sale_price          numeric(12,2) not null default 0 check (sale_price     >= 0),
  promotional_price   numeric(12,2)          check (promotional_price >= 0),
  vat_rate            numeric(5,2)  not null default 20,
  availability        availability_t not null default 'in_stock',
  warranty            text not null default '12 mois',

  -- الستوك. quantity ما كيتكتبش بيد: كيتبدّل غير بـ apply_stock_movement().
  quantity            int not null default 0 check (quantity >= 0),
  alert_threshold     int not null default 0 check (alert_threshold >= 0),
  tracking_mode       tracking_mode not null default 'quantity',

  specs               jsonb not null default '{}'::jsonb,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
comment on column products.quantity is
  'ما تبدّلهاش بيدك ف UPDATE — استعمل apply_stock_movement() باش يتقيّد الحركة.';

create index products_category_idx    on products(category_id);
create index products_brand_idx       on products(brand_id);
create index products_barcode_idx     on products(barcode);
create index products_low_stock_idx   on products(quantity) where status = 'active';
-- البحث بالسمية ولا بالـ SKU ف الكيس
create index products_search_idx on products
  using gin (to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(sku,'')));

create table product_images (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  url        text not null,
  sort_order int  not null default 0,
  is_main    boolean not null default false
);
create index product_images_product_idx on product_images(product_id);

-- التليفونات والبيسيات كل واحد عندو IMEI / رقم خاص بيه
create table serial_units (
  id                uuid primary key default gen_random_uuid(),
  product_id        uuid not null references products(id) on delete cascade,
  serial_number     text not null unique,     -- IMEI ولا S/N
  status            serial_status not null default 'in_stock',
  location_id       uuid references locations(id) on delete set null,
  receipt_reference text,
  notes             text,
  created_at        timestamptz not null default now()
);
create index serial_units_product_idx on serial_units(product_id, status);

-- ========================= 6. الستوك =========================

-- جورنال ديال الحركات. ما كيتمسح منو والو — هادا هو اللي كيفسّر
-- علاش الستوك ولا هكا.
create table stock_movements (
  id                uuid primary key default gen_random_uuid(),
  product_id        uuid not null references products(id) on delete restrict,
  type              stock_movement_type not null,
  quantity_delta    int not null check (quantity_delta <> 0),  -- + دخول، - خروج
  previous_quantity int not null,
  new_quantity      int not null,
  unit_cost         numeric(12,2) not null default 0,
  total_cost_delta  numeric(12,2) not null default 0,
  reason            text not null default '',
  reference         text,                     -- TCK-… / BC-… / OR-…
  location_id       uuid references locations(id) on delete set null,
  serials           text[] not null default '{}',
  notes             text,
  created_by        uuid references profiles(id) on delete set null,
  created_at        timestamptz not null default now()
);
create index stock_movements_product_idx on stock_movements(product_id, created_at desc);
create index stock_movements_date_idx    on stock_movements(created_at desc);

-- ======================== 7. الشريان ========================

create table purchase_orders (
  id             uuid primary key default gen_random_uuid(),
  reference      text not null unique,        -- BC-2026-0001
  supplier_id    uuid not null references suppliers(id) on delete restrict,
  status         purchase_status not null default 'draft',
  order_date     date not null default current_date,
  expected_date  date,
  received_date  date,
  shipping_cost  numeric(12,2) not null default 0,
  vat_rate       numeric(5,2)  not null default 20,
  invoice_number text,
  notes          text,
  created_by     uuid references profiles(id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index purchase_orders_supplier_idx on purchase_orders(supplier_id, order_date desc);

create table purchase_lines (
  id                 uuid primary key default gen_random_uuid(),
  order_id           uuid not null references purchase_orders(id) on delete cascade,
  product_id         uuid not null references products(id) on delete restrict,
  -- السمية محفوظة ف السطر: إلا تبدّلات السلعة، الكوموند القديم يبقى مقروء.
  product_name       text not null,
  sku                text not null,
  quantity_ordered   int not null check (quantity_ordered > 0),
  quantity_received  int not null default 0 check (quantity_received >= 0),
  unit_cost          numeric(12,2) not null check (unit_cost >= 0),
  constraint received_not_above_ordered
    check (quantity_received <= quantity_ordered)
);
create index purchase_lines_order_idx on purchase_lines(order_id);

create table purchase_payments (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references purchase_orders(id) on delete cascade,
  amount     numeric(12,2) not null check (amount > 0),
  method     purchase_method not null,
  reference  text,
  paid_at    date not null default current_date,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index purchase_payments_order_idx on purchase_payments(order_id);

-- ======================== 8. التوصال ========================

create table stock_receptions (
  id              uuid primary key default gen_random_uuid(),
  reference       text not null unique,       -- REC-2026-0001
  order_id        uuid references purchase_orders(id) on delete set null,
  supplier_id     uuid references suppliers(id)       on delete set null,
  location_id     uuid references locations(id)       on delete set null,
  status          text not null default 'draft' check (status in ('draft','completed')),
  received_on     date not null default current_date,
  notes           text,
  created_by      uuid references profiles(id) on delete set null,
  created_at      timestamptz not null default now()
);

create table stock_reception_lines (
  id           uuid primary key default gen_random_uuid(),
  reception_id uuid not null references stock_receptions(id) on delete cascade,
  product_id   uuid not null references products(id) on delete restrict,
  product_name text not null,
  sku          text not null,
  quantity     int not null check (quantity > 0),
  unit_cost    numeric(12,2) not null default 0,
  serials      text[] not null default '{}'
);
create index stock_reception_lines_reception_idx on stock_reception_lines(reception_id);

-- ========================= 9. الإحصا =========================

create table inventory_counts (
  id           uuid primary key default gen_random_uuid(),
  reference    text not null unique,          -- INV-2026-0001
  title        text not null,
  status       count_status not null default 'draft',
  category_id  uuid references categories(id) on delete set null,  -- null = كلشي
  location_id  uuid references locations(id)  on delete set null,
  notes        text,
  created_by   uuid references profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  completed_at timestamptz
);

create table inventory_count_items (
  id                uuid primary key default gen_random_uuid(),
  count_id          uuid not null references inventory_counts(id) on delete cascade,
  product_id        uuid not null references products(id) on delete restrict,
  expected_quantity int not null,
  counted_quantity  int,                      -- null = باقي ما تحسبش
  unit_cost         numeric(12,2) not null default 0,
  notes             text,
  unique (count_id, product_id)
);

-- ========================== 10. البيع ==========================

create table sales (
  id              uuid primary key default gen_random_uuid(),
  reference       text not null unique,       -- VTE-2026-0142
  receipt_number  text not null unique,       -- TCK-2026-0142
  customer_id     uuid references customers(id) on delete set null,
  -- محفوظين ف البيعة حيت الكليان العابر ما عندوش دوسي
  customer_name   text not null default 'كليان عابر',
  customer_phone  text,
  cashier_id      uuid references profiles(id) on delete set null,
  cashier_name    text not null,
  location_id     uuid references locations(id) on delete set null,

  subtotal_ht     numeric(12,2) not null default 0,
  total_vat       numeric(12,2) not null default 0,
  discount_amount numeric(12,2) not null default 0,
  total_ttc       numeric(12,2) not null default 0,
  total_quantity  int           not null default 0,

  payment_method  payment_method not null,
  cash_received   numeric(12,2),
  change_given    numeric(12,2),
  payment_reference text,

  status          sale_status not null default 'completed',
  notes           text,
  created_at      timestamptz not null default now()
);
create index sales_date_idx     on sales(created_at desc);
create index sales_customer_idx on sales(customer_id);

create table sale_items (
  id              uuid primary key default gen_random_uuid(),
  sale_id         uuid not null references sales(id) on delete cascade,
  product_id      uuid references products(id) on delete set null,
  -- نسخة ديال السلعة ف اللحظة ديال البيع. حتى إلا تبدّل الثمن من بعد،
  -- التشيكي القديم كيبقى كيبان بحال ما تطبع.
  name            text not null,
  sku             text not null,
  barcode         text,
  category_name   text,
  quantity        int not null check (quantity > 0),
  unit_price_ttc  numeric(12,2) not null,
  unit_price_ht   numeric(12,2) not null,
  vat_rate        numeric(5,2)  not null default 20,
  discount_amount numeric(12,2) not null default 0,
  total_ht        numeric(12,2) not null,
  total_vat       numeric(12,2) not null,
  total_ttc       numeric(12,2) not null,
  serial_number   text,
  warranty        text
);
create index sale_items_sale_idx    on sale_items(sale_id);
create index sale_items_product_idx on sale_items(product_id);

-- ====================== 11. الريباراسيون ======================

create table repairs (
  id             uuid primary key default gen_random_uuid(),
  repair_number  text not null unique,        -- OR-4588، هادا اللي كيتسكانا
  customer_id    uuid references customers(id) on delete set null,
  customer_name  text not null,
  customer_phone text not null,
  customer_whatsapp text,
  customer_email text,
  customer_address  text,

  device_type    device_type not null,
  device_brand   text not null,
  device_model   text not null,
  device_serial  text,
  device_imei    text,
  device_color   text,
  device_under_warranty boolean not null default false,
  device_specs   jsonb not null default '{}'::jsonb,
  original_sale_id uuid references sales(id) on delete set null,

  -- حالة الجهاز ملي وصل: الإيكران، الشاسي، البطري، التصاور…
  intake_condition jsonb not null default '{}'::jsonb,
  accessories      text[] not null default '{}',
  accessories_notes text,

  reported_issue   text not null,
  detailed_description text not null default '',
  symptoms         text[] not null default '{}',
  requested_repair text,
  technician_diagnosis text,
  diagnosed_at     timestamptz,
  technician_recommendations text,

  priority       repair_priority not null default 'normal',
  status         repair_status   not null default 'received',
  status_reason  text,

  technician_id  uuid references profiles(id) on delete set null,
  technician_name text,
  received_at    timestamptz not null default now(),
  expected_diagnosis_date date,
  estimated_delivery_date date,
  internal_notes text,

  delivered_at   timestamptz,
  delivered_by   uuid references profiles(id) on delete set null,
  accessories_returned boolean,
  delivery_notes text,

  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create index repairs_status_idx   on repairs(status, estimated_delivery_date);
create index repairs_customer_idx on repairs(customer_id);
create index repairs_number_idx   on repairs(repair_number);

create table repair_photos (
  id         uuid primary key default gen_random_uuid(),
  repair_id  uuid not null references repairs(id) on delete cascade,
  url        text not null,
  taken_at   timestamptz not null default now(),
  caption    text
);
create index repair_photos_repair_idx on repair_photos(repair_id);

create table repair_checklist_items (
  id         uuid primary key default gen_random_uuid(),
  repair_id  uuid not null references repairs(id) on delete cascade,
  label      text not null,
  checked    boolean not null default false,
  checked_at timestamptz,
  checked_by uuid references profiles(id) on delete set null,
  sort_order int not null default 0
);
create index repair_checklist_repair_idx on repair_checklist_items(repair_id);

-- القطع اللي تستعملو ف الريباراسيون. ملي تولي 'used' كتنقص من الستوك.
create table repair_parts (
  id           uuid primary key default gen_random_uuid(),
  repair_id    uuid not null references repairs(id) on delete cascade,
  product_id   uuid not null references products(id) on delete restrict,
  product_name text not null,
  sku          text not null,
  quantity     int not null check (quantity > 0),
  unit_cost    numeric(12,2) not null default 0,   -- بلا ضريبة
  unit_price   numeric(12,2) not null default 0,   -- بالضريبة للكليان
  status       part_usage_status not null default 'planned',
  consumed_at  timestamptz,
  movement_id  uuid references stock_movements(id) on delete set null,
  created_at   timestamptz not null default now()
);
create index repair_parts_repair_idx on repair_parts(repair_id);

create table repair_quotes (
  id               uuid primary key default gen_random_uuid(),
  repair_id        uuid not null references repairs(id) on delete cascade,
  revision_number  int  not null default 1,
  diagnostic_fee   numeric(12,2) not null default 0,
  estimated_parts  numeric(12,2) not null default 0,
  estimated_labor  numeric(12,2) not null default 0,
  other_fees       numeric(12,2) not null default 0,
  discount         numeric(12,2) not null default 0,
  vat_rate         numeric(5,2)  not null default 20,
  status           quote_status  not null default 'draft',
  approved_at      timestamptz,
  customer_feedback_notes text,
  created_at       timestamptz not null default now(),
  unique (repair_id, revision_number)
);

create table repair_payments (
  id          uuid primary key default gen_random_uuid(),
  repair_id   uuid not null references repairs(id) on delete cascade,
  amount      numeric(12,2) not null check (amount > 0),
  method      payment_method not null,
  kind        repair_payment_kind not null default 'partial',
  reference   text,
  paid_at     timestamptz not null default now(),
  recorded_by uuid references profiles(id) on delete set null
);
create index repair_payments_repair_idx on repair_payments(repair_id);

-- التاريخ ديال كلشي اللي وقع ف الدوسي
create table repair_activities (
  id          uuid primary key default gen_random_uuid(),
  repair_id   uuid not null references repairs(id) on delete cascade,
  action      text not null,
  description text not null,
  details     jsonb not null default '{}'::jsonb,
  actor_id    uuid references profiles(id) on delete set null,
  actor_name  text,
  created_at  timestamptz not null default now()
);
create index repair_activities_repair_idx on repair_activities(repair_id, created_at desc);
