create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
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
  status text not null default 'Pending' check (status in ('Pending','Approved','Rejected')),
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
  if tg_op = 'INSERT' then
    if auth.uid() is not null and not public.is_admin() then new.role := 'member'; end if;
  elsif new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
  end if;
  return new;
end;
$$;

drop trigger if exists jaga_role_trigger on public.profiles;
create trigger jaga_role_trigger before insert or update on public.profiles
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
drop policy if exists pendaftaran_member_update on public.pendaftaran;

create policy profiles_select on public.profiles
for select using (auth.uid() = id or public.is_admin());

create policy profiles_insert on public.profiles
for insert with check (auth.uid() = id and role = 'member');

create policy profiles_update on public.profiles
for update using (auth.uid() = id or public.is_admin())
with check (auth.uid() = id or public.is_admin());

create policy pendaftaran_select on public.pendaftaran
for select using (auth.uid() = user_id or public.is_admin());

create policy pendaftaran_insert on public.pendaftaran
for insert with check (auth.uid() = user_id and status = 'Pending');

create policy pendaftaran_update on public.pendaftaran
for update using (public.is_admin())
with check (public.is_admin());

create policy pendaftaran_delete on public.pendaftaran
for delete using (public.is_admin());

-- Hak akses tabel untuk role bawaan Supabase.
-- Tanpa ini, PostgREST menolak permintaan dengan "permission denied for table ..."
-- meskipun RLS policy sudah benar, karena policy hanya menyaring baris setelah
-- role punya izin pada tabelnya.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.pendaftaran to authenticated;
revoke all on public.profiles from anon;
revoke all on public.pendaftaran from anon;

-- Migrasi status lama ke istilah status baru yang digunakan aplikasi.
alter table public.pendaftaran alter column status set default 'Pending';
update public.pendaftaran set status = case
  when lower(status) in ('disetujui','approved') then 'Approved'
  when lower(status) in ('ditolak','rejected') then 'Rejected'
  else 'Pending' end;

-- Jalankan perintah berikut secara manual untuk memberikan role admin kepada akun tertentu:
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'email-admin@contoh.com');

-- Pastikan constraint status tersedia juga pada database yang sudah pernah dibuat.
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'pendaftaran_status_check' and conrelid = 'public.pendaftaran'::regclass) then
    alter table public.pendaftaran add constraint pendaftaran_status_check check (status in ('Pending','Approved','Rejected'));
  end if;
end $$;
