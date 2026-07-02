-- =====================================================================
-- BLUE'S TEAM - INTERNAL SYSTEM DATABASE SCHEMA
-- =====================================================================
-- Jalankan file ini di Supabase SQL Editor (Project > SQL Editor > New query)
-- Urutan sudah diatur agar foreign key valid.
-- =====================================================================

-- ---------------------------------------------------------------------
-- EXTENSIONS
-- ---------------------------------------------------------------------
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- ENUM TYPES
-- ---------------------------------------------------------------------
create type user_role as enum ('owner', 'admin', 'staff');
create type account_type as enum ('real', 'demo');
create type client_status as enum ('active', 'inactive', 'stopped', 'pending');
create type transaction_type as enum ('income', 'expense', 'transfer');
create type notification_type as enum ('info', 'success', 'warning', 'error');

-- =====================================================================
-- 1. PROFILES (extends auth.users)
-- =====================================================================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text,
  avatar_url text,
  role user_role not null default 'staff',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table profiles is 'Data profil user, terhubung 1:1 dengan auth.users';

-- =====================================================================
-- 2. BROKERS
-- =====================================================================
create table brokers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  logo_url text,
  website text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- 3. CLIENTS (Client EA)
-- =====================================================================
create table clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  photo_url text,
  broker_id uuid references brokers(id) on delete set null,
  trading_account_number text,
  account_type account_type not null default 'real',
  join_date date not null default current_date,
  start_balance numeric(18,2) not null default 0,
  current_balance numeric(18,2) not null default 0,
  next_month_balance numeric(18,2),
  status client_status not null default 'active',
  pic_id uuid references profiles(id) on delete set null,
  notes text,
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Kolom generated (dihitung otomatis oleh database, bukan manual)
alter table clients add column profit_nominal numeric(18,2)
  generated always as (current_balance - start_balance) stored;

alter table clients add column growth_percent numeric(8,2)
  generated always as (
    case
      when start_balance = 0 then 0
      else round(((current_balance - start_balance) / start_balance) * 100, 2)
    end
  ) stored;

create index idx_clients_broker on clients(broker_id);
create index idx_clients_pic on clients(pic_id);
create index idx_clients_status on clients(status);
create index idx_clients_name_search on clients using gin (to_tsvector('simple', name));

-- =====================================================================
-- 4. CLIENT BALANCE HISTORY (timeline update balance)
-- =====================================================================
create table client_balance_history (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  balance_before numeric(18,2) not null,
  balance_after numeric(18,2) not null,
  note text,
  screenshot_url text,
  recorded_by uuid references profiles(id) on delete set null,
  recorded_at timestamptz not null default now()
);

create index idx_balance_history_client on client_balance_history(client_id);

-- =====================================================================
-- 5. CATEGORIES (kategori transaksi keuangan)
-- =====================================================================
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type transaction_type not null,
  color text default '#2563EB',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (name, type)
);

-- =====================================================================
-- 6. CASH ACCOUNTS (Kas)
-- =====================================================================
create table cash_accounts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  opening_balance numeric(18,2) not null default 0,
  current_balance numeric(18,2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- 7. INCOME (Pemasukan)
-- =====================================================================
create table income (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  category_id uuid references categories(id) on delete set null,
  cash_account_id uuid references cash_accounts(id) on delete set null,
  client_id uuid references clients(id) on delete set null,
  amount numeric(18,2) not null check (amount > 0),
  description text,
  proof_url text,
  staff_id uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index idx_income_date on income(date);
create index idx_income_client on income(client_id);

-- =====================================================================
-- 8. EXPENSE (Pengeluaran)
-- =====================================================================
create table expense (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  category_id uuid references categories(id) on delete set null,
  cash_account_id uuid references cash_accounts(id) on delete set null,
  vendor text,
  amount numeric(18,2) not null check (amount > 0),
  description text,
  attachment_url text,
  staff_id uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index idx_expense_date on expense(date);

-- =====================================================================
-- 9. TRANSACTIONS (transfer antar kas + jurnal umum, opsional dipakai
--    untuk mencatat transfer_antar_kas secara terpisah dari income/expense)
-- =====================================================================
create table transactions (
  id uuid primary key default gen_random_uuid(),
  type transaction_type not null,
  date date not null default current_date,
  from_cash_account_id uuid references cash_accounts(id) on delete set null,
  to_cash_account_id uuid references cash_accounts(id) on delete set null,
  amount numeric(18,2) not null check (amount > 0),
  description text,
  staff_id uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- 10. ATTACHMENTS (dokumen & screenshot client, generik untuk entity apa saja)
-- =====================================================================
create table attachments (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null, -- 'client', 'income', 'expense', dll
  entity_id uuid not null,
  file_url text not null,
  file_name text,
  file_type text,
  uploaded_by uuid references profiles(id) on delete set null,
  uploaded_at timestamptz not null default now()
);

create index idx_attachments_entity on attachments(entity_type, entity_id);

-- =====================================================================
-- 11. ACTIVITY LOGS
-- =====================================================================
create table activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete set null,
  action text not null,          -- contoh: 'client.create', 'balance.update'
  entity_type text,
  entity_id uuid,
  description text not null,
  ip_address text,
  device text,
  created_at timestamptz not null default now()
);

create index idx_activity_logs_user on activity_logs(user_id);
create index idx_activity_logs_created on activity_logs(created_at desc);

-- =====================================================================
-- 12. NOTIFICATIONS
-- =====================================================================
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type notification_type not null default 'info',
  is_read boolean not null default false,
  link text,
  created_at timestamptz not null default now()
);

create index idx_notifications_user on notifications(user_id, is_read);

-- =====================================================================
-- 13. SETTINGS (key-value, per company / global)
-- =====================================================================
create table settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null,
  updated_by uuid references profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- =====================================================================
-- TRIGGERS: updated_at otomatis
-- =====================================================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_profiles_updated_at before update on profiles
  for each row execute function set_updated_at();
create trigger trg_clients_updated_at before update on clients
  for each row execute function set_updated_at();

-- =====================================================================
-- TRIGGER: buat profile otomatis saat user baru signup
-- =====================================================================
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    new.email,
    'staff'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- =====================================================================
-- TRIGGER: catat riwayat setiap current_balance client berubah
-- =====================================================================
create or replace function log_client_balance_change()
returns trigger as $$
begin
  if old.current_balance is distinct from new.current_balance then
    insert into client_balance_history (client_id, balance_before, balance_after, recorded_by)
    values (new.id, old.current_balance, new.current_balance, auth.uid());
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger trg_client_balance_history
  after update on clients
  for each row execute function log_client_balance_change();

-- =====================================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================================
alter table profiles enable row level security;
alter table brokers enable row level security;
alter table clients enable row level security;
alter table client_balance_history enable row level security;
alter table categories enable row level security;
alter table cash_accounts enable row level security;
alter table income enable row level security;
alter table expense enable row level security;
alter table transactions enable row level security;
alter table attachments enable row level security;
alter table activity_logs enable row level security;
alter table notifications enable row level security;
alter table settings enable row level security;

-- Helper function: ambil role user yang sedang login
create or replace function get_my_role()
returns user_role as $$
  select role from profiles where id = auth.uid();
$$ language sql stable security definer;

-- ---- PROFILES ----
create policy "profiles: user lihat semua profile" on profiles
  for select using (auth.uid() is not null);
create policy "profiles: user update profile sendiri" on profiles
  for update using (auth.uid() = id);
create policy "profiles: owner/admin update semua" on profiles
  for update using (get_my_role() in ('owner','admin'));
create policy "profiles: owner kelola user" on profiles
  for insert with check (get_my_role() = 'owner');
create policy "profiles: owner hapus user" on profiles
  for delete using (get_my_role() = 'owner');

-- ---- Data umum (brokers, categories, cash_accounts): semua login bisa lihat,
--      hanya admin/owner yang bisa ubah ----
create policy "brokers: read all" on brokers for select using (auth.uid() is not null);
create policy "brokers: admin write" on brokers for insert with check (get_my_role() in ('owner','admin'));
create policy "brokers: admin update" on brokers for update using (get_my_role() in ('owner','admin'));
create policy "brokers: owner delete" on brokers for delete using (get_my_role() = 'owner');

create policy "categories: read all" on categories for select using (auth.uid() is not null);
create policy "categories: admin write" on categories for insert with check (get_my_role() in ('owner','admin'));
create policy "categories: admin update" on categories for update using (get_my_role() in ('owner','admin'));
create policy "categories: owner delete" on categories for delete using (get_my_role() = 'owner');

create policy "cash_accounts: read all" on cash_accounts for select using (auth.uid() is not null);
create policy "cash_accounts: admin write" on cash_accounts for insert with check (get_my_role() in ('owner','admin'));
create policy "cash_accounts: admin update" on cash_accounts for update using (get_my_role() in ('owner','admin'));
create policy "cash_accounts: owner delete" on cash_accounts for delete using (get_my_role() = 'owner');

-- ---- CLIENTS: semua staff bisa lihat & tambah, staff hanya edit milik sendiri (PIC),
--      admin/owner bebas ----
create policy "clients: read all" on clients for select using (auth.uid() is not null);
create policy "clients: staff+ insert" on clients for insert with check (get_my_role() in ('owner','admin','staff'));
create policy "clients: pic atau admin update" on clients for update using (
  get_my_role() in ('owner','admin') or pic_id = auth.uid()
);
create policy "clients: owner/admin delete" on clients for delete using (get_my_role() in ('owner','admin'));

create policy "balance_history: read all" on client_balance_history for select using (auth.uid() is not null);
create policy "balance_history: staff+ insert" on client_balance_history for insert with check (auth.uid() is not null);

-- ---- FINANCE (income/expense/transactions): read all, insert oleh staff+,
--      update/delete hanya admin/owner (agar histori keuangan aman) ----
create policy "income: read all" on income for select using (auth.uid() is not null);
create policy "income: staff+ insert" on income for insert with check (get_my_role() in ('owner','admin','staff'));
create policy "income: admin update" on income for update using (get_my_role() in ('owner','admin'));
create policy "income: admin delete" on income for delete using (get_my_role() in ('owner','admin'));

create policy "expense: read all" on expense for select using (auth.uid() is not null);
create policy "expense: staff+ insert" on expense for insert with check (get_my_role() in ('owner','admin','staff'));
create policy "expense: admin update" on expense for update using (get_my_role() in ('owner','admin'));
create policy "expense: admin delete" on expense for delete using (get_my_role() in ('owner','admin'));

create policy "transactions: read all" on transactions for select using (auth.uid() is not null);
create policy "transactions: admin write" on transactions for insert with check (get_my_role() in ('owner','admin'));
create policy "transactions: admin delete" on transactions for delete using (get_my_role() in ('owner','admin'));

-- ---- ATTACHMENTS ----
create policy "attachments: read all" on attachments for select using (auth.uid() is not null);
create policy "attachments: staff+ insert" on attachments for insert with check (auth.uid() is not null);
create policy "attachments: uploader/admin delete" on attachments for delete using (
  uploaded_by = auth.uid() or get_my_role() in ('owner','admin')
);

-- ---- ACTIVITY LOGS: hanya owner/admin bisa lihat, sistem yang insert ----
create policy "activity_logs: owner/admin read" on activity_logs for select using (get_my_role() in ('owner','admin'));
create policy "activity_logs: system insert" on activity_logs for insert with check (auth.uid() is not null);

-- ---- NOTIFICATIONS: user hanya lihat & update miliknya sendiri ----
create policy "notifications: own read" on notifications for select using (user_id = auth.uid());
create policy "notifications: own update" on notifications for update using (user_id = auth.uid());
create policy "notifications: system insert" on notifications for insert with check (auth.uid() is not null);

-- ---- SETTINGS: read all, hanya owner yang bisa ubah ----
create policy "settings: read all" on settings for select using (auth.uid() is not null);
create policy "settings: owner write" on settings for insert with check (get_my_role() = 'owner');
create policy "settings: owner update" on settings for update using (get_my_role() = 'owner');

-- =====================================================================
-- SEED DATA AWAL (opsional, aman dijalankan sekali)
-- =====================================================================
insert into categories (name, type, color) values
  ('Deposit Client', 'income', '#22C55E'),
  ('Fee Management', 'income', '#22C55E'),
  ('Lain-lain (Masuk)', 'income', '#22C55E'),
  ('Operasional', 'expense', '#EF4444'),
  ('Gaji', 'expense', '#EF4444'),
  ('Marketing', 'expense', '#EF4444'),
  ('Lain-lain (Keluar)', 'expense', '#EF4444')
on conflict do nothing;

insert into cash_accounts (name, opening_balance, current_balance) values
  ('Kas Utama', 0, 0),
  ('Rekening Bank', 0, 0)
on conflict do nothing;

-- =====================================================================
-- SELESAI. Setelah menjalankan file ini:
-- 1. Buat user pertama lewat Supabase Auth (Dashboard > Authentication)
-- 2. Update role user tersebut menjadi 'owner' secara manual:
--    update profiles set role = 'owner' where email = 'email-anda@domain.com';
-- =====================================================================
