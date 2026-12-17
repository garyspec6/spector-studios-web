-- Paid workshop signups ($10 CAD one-time via Stripe Checkout).
-- Capacity is enforced in the app (60 paid+held spots per workshop_event_id).
-- Run in the Supabase SQL editor. Safe to run again.

create table if not exists public.workshop_signups (
  id uuid default gen_random_uuid() primary key,
  workshop_event_id text not null,
  email text,
  stripe_checkout_session_id text not null,
  stripe_payment_intent_id text,
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'expired')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create unique index if not exists workshop_signups_session_uidx
  on public.workshop_signups (stripe_checkout_session_id);

create index if not exists workshop_signups_event_status_idx
  on public.workshop_signups (workshop_event_id, status);

create index if not exists workshop_signups_pending_created_idx
  on public.workshop_signups (created_at)
  where status = 'pending';

alter table public.workshop_signups enable row level security;

-- No public policies: only the service role (Stripe webhook / checkout APIs) reads and writes.

notify pgrst, 'reload schema';
