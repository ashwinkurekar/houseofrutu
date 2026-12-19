-- HOUSE OF RUTU — Additive, Secure Migration for Legal Policy Rules,
-- Customer Order Requests, Private Evidence Storage, Audit Trail,
-- Contact Inquiries, and Separate Marketing Consent.
--
-- Safe to run multiple times (idempotent). Does NOT delete, reset, or
-- weaken any existing table, row, or RLS policy.

-- 1. Optional additive columns on existing tables (only if tables exist)
do $$
begin
  if to_regclass('public.profiles') is not null then
    alter table public.profiles
      add column if not exists marketing_consent boolean not null default false,
      add column if not exists marketing_consent_updated_at timestamptz;
  end if;

  if to_regclass('public.orders') is not null then
    alter table public.orders
      add column if not exists payment_method text not null default 'prepaid',
      add column if not exists cod_fee integer not null default 0,
      add column if not exists dispatched_at timestamptz,
      add column if not exists delivered_at timestamptz,
      add column if not exists refused_deduction_applied boolean not null default false;
  end if;

  if to_regclass('public.order_items') is not null then
    alter table public.order_items
      add column if not exists is_sale_item boolean not null default false;
  end if;
end $$;

-- 2. Customer Order Requests table (cancellation, return, exchange, damaged_incorrect)
create table if not exists public.order_requests (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  order_number text not null,
  order_item_id uuid references public.order_items(id) on delete set null,
  user_id uuid not null references auth.users(id) on delete cascade,
  request_type text not null check (
    request_type in ('cancellation', 'return', 'exchange', 'damaged_incorrect')
  ),
  reason text not null,
  description text not null default '',
  product_name text,
  original_size text,
  requested_size text,
  is_sale_item boolean not null default false,
  evidence_paths text[] not null default '{}',
  status text not null default 'submitted' check (
    status in (
      'submitted',
      'under_review',
      'approved',
      'rejected',
      'pickup_scheduled',
      'product_received',
      'inspection_completed',
      'refund_processing',
      'refund_completed',
      'exchange_processing',
      'exchange_completed',
      'cancelled'
    )
  ),
  rejection_reason text,
  admin_notes text,
  pickup_details text,
  inspection_notes text,
  refund_reference text,
  refund_amount integer,
  refund_deduction integer not null default 0,
  replacement_courier text,
  replacement_tracking text,
  is_read_by_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_order_requests_user_id on public.order_requests(user_id);
create index if not exists idx_order_requests_order_id on public.order_requests(order_id);
create index if not exists idx_order_requests_status on public.order_requests(status);
create index if not exists idx_order_requests_admin_unread on public.order_requests(is_read_by_admin) where is_read_by_admin = false;

-- Enforce duplicate-request and one-free-exchange-per-order rules at database level
create unique index if not exists uq_order_active_cancellation
  on public.order_requests (order_id)
  where request_type = 'cancellation' and status not in ('rejected', 'cancelled');

create unique index if not exists uq_order_one_free_exchange
  on public.order_requests (order_id)
  where request_type = 'exchange' and status not in ('rejected', 'cancelled');

create unique index if not exists uq_order_item_active_return
  on public.order_requests (order_id, order_item_id)
  where request_type = 'return' and order_item_id is not null and status not in ('rejected', 'cancelled');

create unique index if not exists uq_order_item_active_damage
  on public.order_requests (order_id, order_item_id)
  where request_type = 'damaged_incorrect' and order_item_id is not null and status not in ('rejected', 'cancelled');

-- 3. Order Request Audit Trail table
create table if not exists public.order_request_events (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.order_requests(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_role text not null check (actor_role in ('customer', 'admin', 'system')),
  old_status text,
  new_status text not null,
  note text not null default '',
  customer_visible boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_order_request_events_request_id on public.order_request_events(request_id);

-- 4. Contact Inquiries table (private; admins only for read/manage)
create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null default '',
  order_number text not null default '',
  message text not null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved')),
  admin_notes text not null default '',
  is_read_by_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_contact_inquiries_unread on public.contact_inquiries(is_read_by_admin) where is_read_by_admin = false;

-- 5. Enable Row Level Security (RLS) on all new tables
alter table public.order_requests enable row level security;
alter table public.order_request_events enable row level security;
alter table public.contact_inquiries enable row level security;

-- Helper view omitting internal admin_notes for safe direct customer reads if ever queried via client SDK
create or replace view public.customer_order_requests as
select
  id,
  order_id,
  order_number,
  order_item_id,
  user_id,
  request_type,
  reason,
  description,
  product_name,
  original_size,
  requested_size,
  is_sale_item,
  evidence_paths,
  status,
  rejection_reason,
  pickup_details,
  inspection_notes,
  refund_reference,
  refund_amount,
  refund_deduction,
  replacement_courier,
  replacement_tracking,
  created_at,
  updated_at
from public.order_requests;

-- 6. RLS Policies for order_requests
-- Customers can view only their own requests; Admins can view all requests
drop policy if exists "Customers select own order requests" on public.order_requests;
create policy "Customers select own order requests"
  on public.order_requests
  for select
  using (
    auth.uid() = user_id
    or exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid())
  );

-- Direct customer inserts are restricted to owning orders; primary writes go through server-side validation API
drop policy if exists "Admins update order requests" on public.order_requests;
create policy "Admins update order requests"
  on public.order_requests
  for update
  using (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid()));

-- 7. RLS Policies for order_request_events
drop policy if exists "Customers view visible events on own requests" on public.order_request_events;
create policy "Customers view visible events on own requests"
  on public.order_request_events
  for select
  using (
    (
      customer_visible = true
      and exists (
        select 1 from public.order_requests r
        where r.id = request_id and r.user_id = auth.uid()
      )
    )
    or exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid())
  );

drop policy if exists "Admins manage order request events" on public.order_request_events;
create policy "Admins manage order request events"
  on public.order_request_events
  for insert
  with check (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid()));

-- 8. RLS Policies for contact_inquiries (no public SELECT; admin-only management)
drop policy if exists "Admins manage contact inquiries" on public.contact_inquiries;
create policy "Admins manage contact inquiries"
  on public.contact_inquiries
  for all
  using (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid()));

-- 9. Private Storage Bucket for Customer Order Evidence (photos & videos)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'order-evidence',
  'order-evidence',
  false,
  20971520, -- 20 MB max
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do update set
  public = false,
  file_size_limit = 20971520,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime'];

drop policy if exists "Users upload own order evidence" on storage.objects;
create policy "Users upload own order evidence"
  on storage.objects
  for insert
  with check (
    bucket_id = 'order-evidence'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users and admins read order evidence" on storage.objects;
create policy "Users and admins read order evidence"
  on storage.objects
  for select
  using (
    bucket_id = 'order-evidence'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid())
    )
  );
