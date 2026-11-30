create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nim text,
  nama text,
  role text not null default 'member',
  created_at timestamptz not null default now()
);

create table if not exists public.pendaftaran (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  nama text not null,
  email text not null,
  telepon text not null,
  umur integer not null,
  paket text not null,
  program text not null,
  catatan text,
  status text not null default 'Menunggu',
  created_at timestamptz not null default now()
);

create index if not exists pendaftaran_user_id_idx on public.pendaftaran(user_id);

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'); $$;

create or replace function public.jaga_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists jaga_role_trigger on public.profiles;
create trigger jaga_role_trigger before update on public.profiles
for each row execute function public.jaga_role();

alter table public.profiles enable row level security;
alter table public.pendaftaran enable row level security;

drop policy if exists profiles_select on public.profiles;
drop policy if exists profiles_insert on public.profiles;
drop policy if exists profiles_update on public.profiles;
drop policy if exists pendaftaran_select on public.pendaftaran;
drop policy if exists pendaftaran_insert on public.pendaftaran;
drop policy if exists pendaftaran_update on public.pendaftaran;
drop policy if exists pendaftaran_delete on public.pendaftaran;

create policy profiles_select on public.profiles
for select using (auth.uid() = id or public.is_admin());

create policy profiles_insert on public.profiles
for insert with check (auth.uid() = id);

create policy profiles_update on public.profiles
for update using (auth.uid() = id or public.is_admin())
with check (auth.uid() = id or public.is_admin());

create policy pendaftaran_select on public.pendaftaran
for select using (auth.uid() = user_id or public.is_admin());

create policy pendaftaran_insert on public.pendaftaran
for insert with check (auth.uid() = user_id);

create policy pendaftaran_update on public.pendaftaran
for update using (auth.uid() = user_id or public.is_admin())
with check (auth.uid() = user_id or public.is_admin());

create policy pendaftaran_delete on public.pendaftaran
for delete using (auth.uid() = user_id or public.is_admin());
