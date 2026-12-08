-- BookEasy Database Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query → paste → Run)

-- ── BUSINESSES ──────────────────────────────────────────────
create table if not exists businesses (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz default now(),
  owner_name    text not null,
  business_name text not null,
  phone         text not null,
  city          text not null default 'Kalyan, Maharashtra',
  biz_type      text not null,  -- salon | clinic | tutor | yoga | spa | other
  services      text[],         -- selected service tags
  work_hours    text default '9 AM – 6 PM',
  slot_duration text default '30 minutes',
  slug          text unique not null,
  plan          text default 'starter',  -- starter | pro | business
  plan_expires_at timestamptz,
  razorpay_sub_id text,
  active        boolean default true
);

-- ── BOOKINGS ────────────────────────────────────────────────
create table if not exists bookings (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz default now(),
  business_id     uuid references businesses(id) on delete cascade,
  customer_name   text not null,
  customer_phone  text not null,
  service_name    text not null,
  service_price   integer not null,  -- in paise (₹300 = 30000)
  booking_date    date not null,
  booking_time    text not null,
  status          text default 'confirmed',  -- confirmed | cancelled | done
  payment_id      text,                      -- Razorpay payment ID
  reminder_sent   boolean default false
);

-- ── PAYMENTS ────────────────────────────────────────────────
create table if not exists payments (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz default now(),
  business_id     uuid references businesses(id) on delete cascade,
  razorpay_order_id  text,
  razorpay_payment_id text,
  amount          integer not null,  -- in paise
  plan            text not null,
  status          text default 'pending'  -- pending | paid | failed
);

-- ── ROW LEVEL SECURITY ──────────────────────────────────────
alter table businesses enable row level security;
alter table bookings    enable row level security;
alter table payments    enable row level security;

-- Allow public read of business by slug (for customer booking page)
create policy "Public can view business by slug"
  on businesses for select
  using (true);

-- Allow public insert of bookings (customers booking)
create policy "Anyone can create a booking"
  on bookings for insert
  with check (true);

-- Allow public read of own bookings (by business_id)
create policy "Anyone can read bookings"
  on bookings for select
  using (true);

-- Allow insert of businesses (owner signup)
create policy "Anyone can register a business"
  on businesses for insert
  with check (true);

-- Allow update of own business
create policy "Anyone can update business"
  on businesses for update
  using (true);

-- Allow insert of payments
create policy "Anyone can create payment"
  on payments for insert
  with check (true);

create policy "Anyone can read payments"
  on payments for select
  using (true);

-- ── INDEXES ─────────────────────────────────────────────────
create index if not exists idx_bookings_business_id on bookings(business_id);
create index if not exists idx_bookings_date on bookings(booking_date);
create index if not exists idx_businesses_slug on businesses(slug);
