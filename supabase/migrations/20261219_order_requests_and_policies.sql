-- HOUSE OF RUTU — Additive, Secure Migration for Legal Policy Rules,
-- Customer Order Requests, Private Evidence Storage, Audit Trail,
-- Contact Inquiries, and Separate Marketing Consent.
--
-- Safety guarantees:
-- 1. Wrapped in a single transaction (BEGIN / COMMIT) — rolls back cleanly on any error.
-- 2. Idempotent / repeatable — safe to run more than once.
-- 3. Does NOT modify, backfill, or reclassify existing customer, order, or payment rows.
-- 4. Does NOT weaken or replace any existing table RLS or storage bucket policy
--    (only manages policies explicitly created by this migration for new objects and
--    the new private 'order-evidence' bucket).
-- 5. Requires PostgreSQL 15+ for security_invoker views (fails closed if unsupported).
-- 6. Preflight-checks referenced tables and columns before making any changes.

begin;

-- 0. Preflight safety checks (fail cleanly before altering anything)
do $$
begin
  -- Require PostgreSQL 15+ so security_invoker = true is enforced on views
  if current_setting('server_version_num')::int < 150000 then
    raise exception
      'Migration requires PostgreSQL 15+ for security_invoker views (detected %). No changes were made.',
      current_setting('server_version');
  end if;

  -- Verify required existing tables exist
  if to_regclass('public.orders') is null then
    raise exception 'Required table public.orders does not exist. Run the base schema migration first.';
  end if;

  if to_regclass('public.order_items') is null then
    raise exception 'Required table public.order_items does not exist. Run the base schema migration first.';
  end if;

  if to_regclass('public.admin_roles') is null then
    raise exception 'Required table public.admin_roles does not exist. Run the base schema migration first.';
  end if;

  -- Verify required referenced columns exist on existing tables
  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders' and column_name = 'id'
  ) or not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'orders' and column_name = 'user_id'
  ) then
    raise exception 'Table public.orders must contain columns (id, user_id). No changes were made.';
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'order_items' and column_name = 'id'
  ) then
    raise exception 'Table public.order_items must contain column (id). No changes were made.';
  end if;

  if not exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'admin_roles' and column_name = 'user_id'
  ) then
    raise exception 'Table public.admin_roles must contain column (user_id). No changes were made.';
  end if;

  if to_regclass('storage.buckets') is null or to_regclass('storage.objects') is null then
    raise exception 'Supabase Storage schema (storage.buckets / storage.objects) is not available.';
  end if;
end $$;

-- 1. Additive columns on existing tables (preserving all existing historical values)
do $$
declare
  v_pm_exists boolean;
  v_pm_default text;
  v_pm_nullable text;
  v_pm_type text;
  v_cod_exists boolean;
  v_cod_default text;
  v_cod_nullable text;
  v_cod_type text;
begin
  if to_regclass('public.profiles') is not null then
    alter table public.profiles
      add column if not exists marketing_consent boolean not null default false,
      add column if not exists marketing_consent_updated_at timestamptz;
  end if;

  -- Check existing orders.payment_method column before altering anything
  select true, column_default, is_nullable, data_type
    into v_pm_exists, v_pm_default, v_pm_nullable, v_pm_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'orders'
    and column_name = 'payment_method';

  if not coalesce(v_pm_exists, false) then
    -- New column: nullable with NO default so historical orders remain NULL (unclassified).
    alter table public.orders add column payment_method text;
  else
    if v_pm_type not in ('text', 'character varying') then
      raise exception
        'Existing public.orders.payment_method has unexpected type (%). No changes were made.',
        v_pm_type;
    end if;

    -- Remove any misleading default (e.g. 'prepaid') for future inserts without touching existing rows.
    if v_pm_default is not null then
      alter table public.orders alter column payment_method drop default;
      raise notice
        'Dropped default (%) from existing public.orders.payment_method; all existing values preserved.',
        v_pm_default;
    end if;

    if v_pm_nullable = 'NO' then
      raise notice
        'Existing public.orders.payment_method is NOT NULL; existing values preserved. Future inserts must provide payment_method explicitly.';
    end if;

    if exists (
      select 1 from public.orders
      where payment_method is not null
        and payment_method not in ('prepaid', 'cod')
    ) then
      raise exception
        'Existing public.orders.payment_method contains values outside (''prepaid'', ''cod''). Resolve before adding constraint; no rows were modified.';
    end if;
  end if;

  -- Check existing orders.cod_fee column before altering anything
  select true, column_default, is_nullable, data_type
    into v_cod_exists, v_cod_default, v_cod_nullable, v_cod_type
  from information_schema.columns
  where table_schema = 'public'
    and table_name = 'orders'
    and column_name = 'cod_fee';

  if not coalesce(v_cod_exists, false) then
    -- New column: nullable with NO default so historical orders are not assumed to be 0.
    alter table public.orders add column cod_fee integer;
  else
    if v_cod_type not in ('integer', 'bigint', 'smallint', 'numeric') then
      raise exception
        'Existing public.orders.cod_fee has unexpected type (%). No changes were made.',
        v_cod_type;
    end if;

    -- Remove any misleading default (e.g. 0) for future inserts without touching existing rows.
    if v_cod_default is not null then
      alter table public.orders alter column cod_fee drop default;
      raise notice
        'Dropped default (%) from existing public.orders.cod_fee; all existing values preserved.',
        v_cod_default;
    end if;

    if v_cod_nullable = 'NO' then
      raise notice
        'Existing public.orders.cod_fee is NOT NULL; existing values preserved. Future inserts must provide cod_fee explicitly.';
    end if;

    if exists (
      select 1 from public.orders
      where cod_fee is not null
        and cod_fee < 0
    ) then
      raise exception
        'Existing public.orders.cod_fee contains negative values. Resolve before adding constraint; no rows were modified.';
    end if;
  end if;

  alter table public.orders
    add column if not exists dispatched_at timestamptz,
    add column if not exists delivered_at timestamptz,
    add column if not exists refused_deduction_applied boolean not null default false;

  if not exists (
    select 1 from pg_constraint
    where conname = 'orders_payment_method_check'
      and conrelid = 'public.orders'::regclass
  ) then
    alter table public.orders
      add constraint orders_payment_method_check
      check (payment_method is null or payment_method in ('prepaid', 'cod'));
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'orders_cod_fee_non_negative_check'
      and conrelid = 'public.orders'::regclass
  ) then
    alter table public.orders
      add constraint orders_cod_fee_non_negative_check
      check (cod_fee is null or cod_fee >= 0);
  end if;

  -- is_sale_item is nullable with NO default so historical order items are preserved
  -- without incorrectly assuming they were regular-priced.
  alter table public.order_items
    add column if not exists is_sale_item boolean;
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
  refund_amount integer check (refund_amount is null or refund_amount >= 0),
  refund_deduction integer not null default 0 check (refund_deduction >= 0),
  replacement_courier text,
  replacement_tracking text,
  is_read_by_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_order_requests_user_id on public.order_requests(user_id);
create index if not exists idx_order_requests_order_id on public.order_requests(order_id);
create index if not exists idx_order_requests_status on public.order_requests(status);
create index if not exists idx_order_requests_admin_unread
  on public.order_requests(is_read_by_admin) where is_read_by_admin = false;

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

create index if not exists idx_order_request_events_request_id
  on public.order_request_events(request_id);

-- 4. Contact Inquiries table (private; server writes via service_role, admins manage)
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

create index if not exists idx_contact_inquiries_unread
  on public.contact_inquiries(is_read_by_admin) where is_read_by_admin = false;

-- 5. Enable Row Level Security (RLS) on all new tables
alter table public.order_requests enable row level security;
alter table public.order_request_events enable row level security;
alter table public.contact_inquiries enable row level security;

-- 6. Explicit least-privilege table grants (override Supabase default public-schema grants)
-- Server routes use service_role (bypasses RLS) for validated writes and admin reads.
revoke all on table public.order_requests from public, anon, authenticated;
grant select (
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
) on table public.order_requests to authenticated;
-- Intentionally excludes admin_notes and is_read_by_admin from direct client SELECT.
grant update on table public.order_requests to authenticated;
grant all on table public.order_requests to service_role;

revoke all on table public.order_request_events from public, anon, authenticated;
grant select, insert on table public.order_request_events to authenticated;
grant all on table public.order_request_events to service_role;

revoke all on table public.contact_inquiries from public, anon, authenticated;
grant select, insert, update, delete on table public.contact_inquiries to authenticated;
grant all on table public.contact_inquiries to service_role;

-- 7. Secure customer-facing view with security_invoker = true (enforces caller RLS)
--    AND explicit ownership filter (defense-in-depth). Omits admin_notes & is_read_by_admin.
--    Admins read all requests through the backend API (or public.order_requests under admin RLS).
create or replace view public.customer_order_requests
  with (security_invoker = true)
as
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
from public.order_requests
where auth.uid() is not null
  and user_id = auth.uid();

revoke all on public.customer_order_requests from public, anon, authenticated;
grant select on public.customer_order_requests to authenticated;

-- 8. RLS Policies for order_requests (explicitly scoped TO authenticated)
-- Customers select only their own rows; admins select all rows.
-- (Column-level GRANT above prevents direct client reads of admin_notes / is_read_by_admin.)
drop policy if exists "Customers select own order requests" on public.order_requests;
create policy "Customers select own order requests"
  on public.order_requests
  for select
  to authenticated
  using (
    auth.uid() = user_id
    or exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid())
  );

-- Only admins may update order requests directly; customer creation/validation runs on server.
drop policy if exists "Admins update order requests" on public.order_requests;
create policy "Admins update order requests"
  on public.order_requests
  for update
  to authenticated
  using (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid()));

-- 9. RLS Policies for order_request_events (explicitly scoped TO authenticated)
drop policy if exists "Customers view visible events on own requests" on public.order_request_events;
create policy "Customers view visible events on own requests"
  on public.order_request_events
  for select
  to authenticated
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
  to authenticated
  with check (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid()));

-- 10. RLS Policies for contact_inquiries (no anon/customer access; admins only)
drop policy if exists "Admins manage contact inquiries" on public.contact_inquiries;
create policy "Admins manage contact inquiries"
  on public.contact_inquiries
  for all
  to authenticated
  using (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid()))
  with check (exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid()));

-- 11. Private Storage Bucket for Customer Order Evidence (photos & videos)
--     Insert ONLY if it does not exist. Never modifies existing buckets.
--     If 'order-evidence' already exists, verify it is private and safely configured;
--     abort with a clear error if any setting is incompatible.
do $$
declare
  v_allowed_mimes constant text[] := array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'video/mp4',
    'video/webm',
    'video/quicktime'
  ];
  v_max_bytes constant bigint := 20971520; -- 20 MB max
  v_bucket_public boolean;
  v_bucket_limit bigint;
  v_bucket_mimes text[];
begin
  select public, file_size_limit, allowed_mime_types
    into v_bucket_public, v_bucket_limit, v_bucket_mimes
  from storage.buckets
  where id = 'order-evidence';

  if not found then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'order-evidence',
      'order-evidence',
      false,
      v_max_bytes,
      v_allowed_mimes
    );
  else
    if v_bucket_public is distinct from false then
      raise exception
        'Existing storage bucket ''order-evidence'' is not private (public = %). Migration aborted without modifying the bucket.',
        v_bucket_public;
    end if;

    if v_bucket_limit is null or v_bucket_limit <= 0 or v_bucket_limit > v_max_bytes then
      raise exception
        'Existing storage bucket ''order-evidence'' has an incompatible file_size_limit (% bytes; must be between 1 and % bytes). Migration aborted without modifying the bucket.',
        v_bucket_limit,
        v_max_bytes;
    end if;

    if v_bucket_mimes is null
       or cardinality(v_bucket_mimes) = 0
       or not (v_bucket_mimes <@ v_allowed_mimes) then
      raise exception
        'Existing storage bucket ''order-evidence'' has incompatible allowed_mime_types (%). Migration aborted without modifying the bucket.',
        v_bucket_mimes;
    end if;
  end if;
end $$;

-- Unique house_of_rutu_-prefixed policies only — never touches any unrelated Storage policy.
-- Customers may only upload inside <their-user-id>/<their-owned-order-id>/<file>
drop policy if exists "house_of_rutu_order_evidence_insert_own" on storage.objects;
create policy "house_of_rutu_order_evidence_insert_own"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'order-evidence'
    and auth.uid() is not null
    and position('..' in name) = 0
    and position('\' in name) = 0
    and left(name, 1) <> '/'
    and array_length(storage.foldername(name), 1) >= 2
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (
      select 1 from public.orders o
      where o.id::text = (storage.foldername(name))[2]
        and o.user_id = auth.uid()
    )
  );

-- Only the owning customer or an admin may read files in 'order-evidence'
-- (No permissive UPDATE/DELETE policies are added for customers so evidence cannot be overwritten.)
drop policy if exists "house_of_rutu_order_evidence_select_own_or_admin" on storage.objects;
create policy "house_of_rutu_order_evidence_select_own_or_admin"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'order-evidence'
    and auth.uid() is not null
    and position('..' in name) = 0
    and position('\' in name) = 0
    and left(name, 1) <> '/'
    and (
      (
        array_length(storage.foldername(name), 1) >= 2
        and (storage.foldername(name))[1] = auth.uid()::text
        and exists (
          select 1 from public.orders o
          where o.id::text = (storage.foldername(name))[2]
            and o.user_id = auth.uid()
        )
      )
      or exists (select 1 from public.admin_roles ar where ar.user_id = auth.uid())
    )
  );

commit;
