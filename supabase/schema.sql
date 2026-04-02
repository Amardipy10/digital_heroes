-- ============================================
-- Golf Charity Platform — Supabase Schema
-- Run this SQL in Supabase SQL Editor
-- ============================================

-- Enable UUID generation
create extension if not exists "uuid-ossp";

-- ── Profiles ──
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text not null,
  role text default 'user' check (role in ('user', 'admin')),
  selected_charity_id uuid,
  charity_percentage integer default 10 check (charity_percentage >= 10 and charity_percentage <= 100),
  stripe_customer_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ── Subscriptions ──
create table if not exists public.subscriptions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  stripe_subscription_id text,
  plan_type text default 'monthly' check (plan_type in ('monthly', 'yearly')),
  status text default 'inactive' check (status in ('active', 'inactive', 'cancelled', 'past_due', 'lapsed')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  monthly_amount integer default 999,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ── Scores ──
create table if not exists public.scores (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  score integer not null check (score >= 1 and score <= 45),
  played_date date not null,
  created_at timestamptz default now()
);

-- ── Charities ──
create table if not exists public.charities (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  category text,
  image_url text,
  website_url text,
  is_featured boolean default false,
  upcoming_events text,
  total_received integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Add FK constraint for profiles.selected_charity_id
alter table public.profiles
  add constraint profiles_charity_fk
  foreign key (selected_charity_id)
  references public.charities(id) on delete set null;

-- ── Draws ──
create table if not exists public.draws (
  id uuid default uuid_generate_v4() primary key,
  draw_date date not null,
  month integer not null,
  year integer not null,
  status text default 'pending' check (status in ('pending', 'completed', 'published')),
  draw_type text default 'random' check (draw_type in ('random', 'algorithmic')),
  winning_numbers integer[] not null,
  total_pool integer default 0,
  five_match_pool integer default 0,
  four_match_pool integer default 0,
  three_match_pool integer default 0,
  jackpot_rollover integer default 0,
  published_at timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

-- ── Draw Entries ──
create table if not exists public.draw_entries (
  id uuid default uuid_generate_v4() primary key,
  draw_id uuid references public.draws(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  entry_numbers integer[] not null,
  created_at timestamptz default now(),
  unique(draw_id, user_id)
);

-- ── Draw Results ──
create table if not exists public.draw_results (
  id uuid default uuid_generate_v4() primary key,
  draw_id uuid references public.draws(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  matched_numbers integer[],
  match_count integer not null check (match_count >= 0 and match_count <= 5),
  prize_amount integer default 0,
  created_at timestamptz default now()
);

-- ── Winner Verifications ──
create table if not exists public.winner_verifications (
  id uuid default uuid_generate_v4() primary key,
  draw_result_id uuid references public.draw_results(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  proof_image_url text,
  status text default 'pending' check (status in ('pending', 'approved', 'rejected')),
  admin_notes text,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz default now()
);

-- ── Payments ──
create table if not exists public.payments (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  draw_result_id uuid references public.draw_results(id),
  amount integer not null,
  status text default 'pending' check (status in ('pending', 'paid', 'failed')),
  paid_at timestamptz,
  created_at timestamptz default now()
);

-- ── Charity Contributions ──
create table if not exists public.charity_contributions (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  charity_id uuid references public.charities(id) on delete cascade not null,
  amount integer not null,
  month integer not null,
  year integer not null,
  created_at timestamptz default now()
);

-- ── Donations (one-time) ──
create table if not exists public.donations (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  charity_id uuid references public.charities(id) on delete cascade not null,
  amount integer not null,
  is_anonymous boolean default false,
  created_at timestamptz default now()
);

-- ── Notifications ──
create table if not exists public.notifications (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  message text,
  type text default 'general',
  is_read boolean default false,
  created_at timestamptz default now()
);

-- ============================================
-- Row Level Security (RLS)
-- ============================================

alter table public.profiles enable row level security;
alter table public.subscriptions enable row level security;
alter table public.scores enable row level security;
alter table public.charities enable row level security;
alter table public.draws enable row level security;
alter table public.draw_entries enable row level security;
alter table public.draw_results enable row level security;
alter table public.winner_verifications enable row level security;
alter table public.payments enable row level security;
alter table public.charity_contributions enable row level security;
alter table public.donations enable row level security;
alter table public.notifications enable row level security;

-- Profiles: users see own, admins see all
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Admins can view all profiles" on public.profiles for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Subscriptions: users see own
create policy "Users can view own subscription" on public.subscriptions for select using (auth.uid() = user_id);

-- Scores: users CRUD own scores
create policy "Users can view own scores" on public.scores for select using (auth.uid() = user_id);
create policy "Users can insert own scores" on public.scores for insert with check (auth.uid() = user_id);
create policy "Users can update own scores" on public.scores for update using (auth.uid() = user_id);
create policy "Users can delete own scores" on public.scores for delete using (auth.uid() = user_id);

-- Charities: public read, admin write
create policy "Anyone can view charities" on public.charities for select using (true);
create policy "Admins can manage charities" on public.charities for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Draws: published draws are public
create policy "Published draws are public" on public.draws for select using (status = 'published');
create policy "Admins can manage draws" on public.draws for all using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
);

-- Draw entries: users see own
create policy "Users can view own entries" on public.draw_entries for select using (auth.uid() = user_id);

-- Draw results: users see own
create policy "Users can view own results" on public.draw_results for select using (auth.uid() = user_id);

-- Winner verifications: users see own
create policy "Users can view own verifications" on public.winner_verifications for select using (auth.uid() = user_id);
create policy "Users can insert own verifications" on public.winner_verifications for insert with check (auth.uid() = user_id);

-- Payments: users see own
create policy "Users can view own payments" on public.payments for select using (auth.uid() = user_id);

-- Donations: users see own
create policy "Users can view own donations" on public.donations for select using (auth.uid() = user_id);
create policy "Users can insert donations" on public.donations for insert with check (auth.uid() = user_id);

-- Notifications: users see own
create policy "Users can view own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users can update own notifications" on public.notifications for update using (auth.uid() = user_id);

-- ============================================
-- Helper Functions
-- ============================================

-- Increment charity total (used by webhook)
create or replace function increment_charity_total(charity_id_param uuid, amount_param integer)
returns void as $$
begin
  update public.charities
  set total_received = total_received + amount_param
  where id = charity_id_param;
end;
$$ language plpgsql security definer;

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for auto profile creation
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- Seed Data: Charities
-- ============================================
insert into public.charities (name, description, category, is_featured, total_received, upcoming_events) values
  ('Golf for Youth', 'Introducing underprivileged children to golf through free coaching, equipment donations, and mentorship programs across the UK.', 'Youth', true, 1245000, 'Youth Golf Day — 15 May 2026'),
  ('Green Earth Foundation', 'Preserving and protecting golf course ecosystems and surrounding natural habitats through sustainable land management.', 'Environment', false, 890000, 'Tree Planting Event — 22 Apr 2026'),
  ('Veterans on the Green', 'Providing therapeutic golf experiences for military veterans recovering from PTSD and physical injuries.', 'Veterans', true, 1520000, 'Veterans Golf Tournament — 8 Jun 2026'),
  ('Community Golf Trust', 'Building accessible golf facilities in underserved communities, making golf available to everyone regardless of background.', 'Community', false, 675000, 'Community Open Day — 1 May 2026'),
  ('Swing for Hope', 'Using golf as therapy for individuals dealing with mental health challenges. Peer-supported group sessions on the green.', 'Mental Health', true, 950000, 'Charity Gala — 20 May 2026'),
  ('Fairway Future', 'Scholarships for talented young golfers from disadvantaged backgrounds to pursue professional training and education.', 'Education', false, 430000, 'Scholarship Applications Open — Apr 2026')
on conflict do nothing;

-- ============================================
-- Storage Bucket for Winner Proofs
-- ============================================
-- Run this separately in Supabase dashboard:
-- insert into storage.buckets (id, name, public) values ('winner-proofs', 'winner-proofs', true);
