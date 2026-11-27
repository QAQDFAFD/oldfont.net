-- OldFont.net Studio Database Schema (Supabase / PostgreSQL)
-- Run this in Supabase SQL Editor when provisioning production persistence.

create type public.plan_tier as enum ('free', 'starter', 'pro', 'studio');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  plan public.plan_tier not null default 'free',
  credits_balance integer not null default 3,
  starter_pass_expires_at timestamptz,
  waffo_subscription_id text unique,
  waffo_last_order_id text unique,
  subscription_status text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_waffo_subscription on public.profiles(waffo_subscription_id);
create index if not exists idx_profiles_waffo_order on public.profiles(waffo_last_order_id);
create index if not exists idx_profiles_email on public.profiles(email);

create table if not exists public.credit_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  delta integer not null,
  reason text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_credit_ledger_user_created on public.credit_ledger(user_id, created_at desc);

create table if not exists public.saved_designs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  tool_type text not null,
  config jsonb not null default '{}'::jsonb,
  preview_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_saved_designs_user_updated on public.saved_designs(user_id, updated_at desc);

create table if not exists public.ai_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null,
  prompt text not null default '',
  input_text text not null default '',
  result_url text,
  credits_cost integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_generations_user_created on public.ai_generations(user_id, created_at desc);

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.saved_designs enable row level security;
alter table public.ai_generations enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile display fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Users can view own credit ledger"
  on public.credit_ledger for select
  using (auth.uid() = user_id);

create policy "Users can manage own saved designs"
  on public.saved_designs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can view own AI generations"
  on public.ai_generations for select
  using (auth.uid() = user_id);

-- Auto-create profile row on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, plan, credits_balance)
  values (new.id, coalesce(new.email, ''), 'free', 3)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
