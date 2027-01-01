-- =====================================================================
--  0013 : التعبئة بالجملة
--
--  للمحلات اللي شاعلة عندهم الخدمة (NEXT_PUBLIC_FEATURE_RECHARGE=1).
--  باقي ما تطبقات على حتى باز. الفلوس بالسنتيم، والنسب بنقطة أساس
--  (8.5% = 850). دالة تسجيل البيعة غتزاد ملي نوصلو السيت بالباز.
-- =====================================================================

create table recharge_rates (
  operator text primary key check (operator in ('iam','inwi','orange')),
  buy_bp   int not null check (buy_bp  between 0 and 5000),
  sell_bp  int not null check (sell_bp between 0 and 5000)
);
insert into recharge_rates values ('iam',850,700), ('inwi',700,600), ('orange',700,600);

create table recharge_clients (
  id        uuid primary key default gen_random_uuid(),
  name      text not null,
  phone     text not null default '',
  iam_bp    int not null check (iam_bp    between 0 and 5000),
  inwi_bp   int not null check (inwi_bp   between 0 and 5000),
  orange_bp int not null check (orange_bp between 0 and 5000),
  active    boolean not null default true
);
create unique index recharge_clients_name on recharge_clients (lower(name)) where active;

-- denom = 0 هي لابيس
create table recharge_purchases (
  id       uuid primary key default gen_random_uuid(),
  at       timestamptz not null default now(),
  operator text not null check (operator in ('iam','inwi','orange')),
  denom    int not null check (denom >= 0),
  qty      int not null check (qty > 0),
  rate_bp  int not null default 0 check (rate_bp between 0 and 5000),
  unit_c   int,
  total_c  bigint not null check (total_c >= 0)
);

create table recharge_sales (
  id          uuid primary key default gen_random_uuid(),
  ref         bigint generated always as identity unique,
  at          timestamptz not null default now(),
  client_id   uuid references recharge_clients(id),
  client_name text not null,
  total_c     bigint not null check (total_c >= 0),
  received_c  bigint not null,
  status      text not null default 'paid' check (status in ('paid','cancelled')),
  check (received_c >= total_c)
);

create table recharge_sale_lines (
  id       uuid primary key default gen_random_uuid(),
  sale_id  uuid not null references recharge_sales(id),
  operator text not null check (operator in ('iam','inwi','orange')),
  denom    int not null check (denom >= 0),
  qty      int not null check (qty > 0),
  rate_bp  int not null default 0 check (rate_bp between 0 and 5000),
  unit_c   int,
  total_c  bigint not null,
  cost_c   bigint not null
);

create table recharge_expenses (
  id       uuid primary key default gen_random_uuid(),
  at       timestamptz not null default now(),
  label    text not null,
  amount_c bigint not null check (amount_c > 0)
);

-- الأمان: غير الخدامة ديال المحل. البيعات ما كيتمسحوش، كيتلغاو.
do $$
declare t text;
begin
  foreach t in array array[
    'recharge_rates','recharge_clients','recharge_purchases',
    'recharge_sales','recharge_sale_lines','recharge_expenses'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format('alter table %I force row level security', t);
    execute format('create policy "staff read %1$s" on %1$I for select using (public.is_staff())', t);
  end loop;

  foreach t in array array['recharge_clients','recharge_purchases','recharge_expenses'] loop
    execute format('create policy "staff insert %1$s" on %1$I for insert with check (public.is_staff())', t);
    execute format('create policy "staff update %1$s" on %1$I for update using (public.is_staff())', t);
  end loop;
end $$;

create policy "manager update recharge_rates" on recharge_rates
  for update using (public.is_manager());
create policy "manager delete recharge_purchases" on recharge_purchases
  for delete using (public.is_manager());
create policy "staff delete recharge_expenses" on recharge_expenses
  for delete using (public.is_staff());
