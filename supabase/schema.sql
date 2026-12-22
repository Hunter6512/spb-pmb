-- ═══════════════════════════════════════════════════════════════
--  SPB-PMB — Supabase schema
--  วิธีใช้: Supabase Dashboard → SQL Editor → วางทั้งไฟล์ → Run
--  รันซ้ำได้ (ใช้ if not exists / or replace / drop policy if exists)
-- ═══════════════════════════════════════════════════════════════


-- ───────────────────────────────────────────────────────────────
--  1. PROFILES  (แทนชีต Admin_Profiles + Priest_Profiles_* + Pending_Registrations)
--     1 แถวต่อ 1 ผู้ใช้ใน auth.users — รหัสผ่านเก็บใน Supabase Auth (bcrypt) ไม่ใช่ที่นี่
-- ───────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  username        text not null,
  roblox_username text,
  display_name    text,
  title           text not null default 'Priest',
  role            text not null default 'priest'
                  check (role in ('admin', 'cardinal', 'archbishop', 'bishop', 'priest')),
  status          text not null default 'pending'
                  check (status in ('pending', 'approved', 'rejected')),
  discord         text,
  avatar_url      text,
  created_at      timestamptz not null default now()
);

create unique index if not exists profiles_username_lower_idx on public.profiles (lower(username));


-- สร้าง profile อัตโนมัติเมื่อมีคนสมัคร (role/status ถูกบังคับเป็น priest/pending เสมอ)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  uname text := coalesce(nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
                         split_part(new.email, '@', 1));
begin
  insert into public.profiles (id, username, roblox_username, display_name, discord)
  values (new.id, uname, uname, uname,
          nullif(trim(new.raw_user_meta_data ->> 'discord'), ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- ตัวช่วยเช็คสิทธิ์ (security definer เพื่อไม่ให้ RLS ของ profiles วนซ้ำตัวเอง)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and status = 'approved'
  );
$$;

create or replace function public.is_approved()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and status = 'approved'
  );
$$;

-- หน้า Register ใช้เช็คว่า username ว่างไหม (คืนแค่ true/false ไม่เปิดเผยข้อมูลอื่น)
create or replace function public.username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from public.profiles where lower(username) = lower(trim(p_username))
  );
$$;

grant execute on function public.username_available(text) to anon, authenticated;


alter table public.profiles enable row level security;

drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

-- ผู้ใช้ทั่วไปแก้ profile ตัวเองไม่ได้ (กันยกระดับ role/status เอง) — แอดมินเท่านั้น
drop policy if exists "profiles: admin update" on public.profiles;
create policy "profiles: admin update" on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());


-- ───────────────────────────────────────────────────────────────
--  2. BOOKINGS  (แทนชีต Bookings)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.bookings (
  id               text primary key
                   default ('BK-' || floor(extract(epoch from clock_timestamp()) * 1000)::bigint::text),
  user_id          uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  scheduled_time   timestamptz not null,
  created_at       timestamptz not null default now(),
  booker_type      text,
  celebrant_title  text,
  celebrant_roblox text,
  organization     text,
  mass_type        text not null,
  cross_bearer     int not null default 0 check (cross_bearer   between 0 and 50),
  mc_count         int not null default 0 check (mc_count       between 0 and 50),
  thurifer_count   int not null default 0 check (thurifer_count between 0 and 50),
  candle_bearers   int not null default 0 check (candle_bearers between 0 and 50),
  concelebrants    int not null default 0 check (concelebrants  between 0 and 50),
  altar_boys       int not null default 0 check (altar_boys     between 0 and 50),
  deacons          int not null default 0 check (deacons        between 0 and 50),
  celebret_link    text,
  notes            text,
  photo_url        text,
  status           text not null default 'Pending'
                   check (status in ('Pending', 'On Review', 'Approved', 'Rejected')),
  admin_note       text,
  updated_at       timestamptz not null default now()
);

create index if not exists bookings_user_idx      on public.bookings (user_id);
create index if not exists bookings_scheduled_idx on public.bookings (scheduled_time);


-- ข้อมูลผู้จองมาจาก profile เสมอ — ค่าที่ browser ส่งมาถูกเขียนทับ
create or replace function public.bookings_before_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  p public.profiles;
begin
  select * into p from public.profiles where id = auth.uid();
  if p.id is null then
    raise exception 'Not signed in';
  end if;

  new.id               := 'BK-' || floor(extract(epoch from clock_timestamp()) * 1000)::bigint::text;
  new.user_id          := p.id;
  new.booker_type      := upper(p.role);
  new.celebrant_title  := p.title;
  new.celebrant_roblox := coalesce(p.roblox_username, p.username);
  new.status           := 'Pending';
  new.admin_note       := null;
  new.created_at       := now();
  new.updated_at       := now();
  return new;
end;
$$;

drop trigger if exists bookings_before_insert on public.bookings;
create trigger bookings_before_insert
  before insert on public.bookings
  for each row execute function public.bookings_before_insert();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists bookings_touch_updated on public.bookings;
create trigger bookings_touch_updated
  before update on public.bookings
  for each row execute function public.touch_updated_at();


alter table public.bookings enable row level security;

drop policy if exists "bookings: read own or admin" on public.bookings;
create policy "bookings: read own or admin" on public.bookings
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "bookings: approved users insert" on public.bookings;
create policy "bookings: approved users insert" on public.bookings
  for insert to authenticated
  with check (public.is_approved() and user_id = auth.uid());

drop policy if exists "bookings: admin update" on public.bookings;
create policy "bookings: admin update" on public.bookings
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "bookings: admin delete" on public.bookings;
create policy "bookings: admin delete" on public.bookings
  for delete to authenticated
  using (public.is_admin());


-- ตารางสาธารณะ (หน้าแรก / ปฏิทิน): เฉพาะคอลัมน์ที่เปิดเผยได้ — ไม่มี notes / admin_note / user_id
-- (view นี้ตั้งใจให้รันด้วยสิทธิ์เจ้าของ จึงข้าม RLS ของ bookings ได้; Supabase linter จะเตือน "security definer view" ซึ่งตั้งใจไว้)
create or replace view public.bookings_public as
  select id,
         scheduled_time,
         mass_type,
         organization,
         nullif(trim(concat_ws(' ', celebrant_title, celebrant_roblox)), '') as celebrant,
         celebrant_roblox,
         status,
         created_at
  from public.bookings;

revoke all on public.bookings_public from anon, authenticated;
grant select on public.bookings_public to anon, authenticated;


-- ───────────────────────────────────────────────────────────────
--  3. ANNOUNCEMENTS  (แทนชีต Announcements)
-- ───────────────────────────────────────────────────────────────
create table if not exists public.announcements (
  id         bigint generated always as identity primary key,
  title      text not null,
  content    text not null default '',
  date       date not null default current_date,
  tag        text not null default 'Notice',
  active     boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.announcements enable row level security;

drop policy if exists "announcements: public read active" on public.announcements;
create policy "announcements: public read active" on public.announcements
  for select to anon, authenticated
  using (active or public.is_admin());

drop policy if exists "announcements: admin write" on public.announcements;
create policy "announcements: admin write" on public.announcements
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());


-- ───────────────────────────────────────────────────────────────
--  4. STORAGE — รูปประกอบการจอง (แทน Google Drive folder)
--     อ่านได้ทุกคนผ่าน public URL; อัปโหลดได้เฉพาะผู้ใช้ที่อนุมัติแล้ว ลงโฟลเดอร์ของตัวเอง
-- ───────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mass-photos', 'mass-photos', true, 5242880, array['image/png', 'image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "mass-photos: approved users upload own folder" on storage.objects;
create policy "mass-photos: approved users upload own folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'mass-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.is_approved()
  );


-- ───────────────────────────────────────────────────────────────
--  4b. รูปโปรไฟล์ — ผู้ใช้เปลี่ยนรูปตัวเองได้ (bucket avatars, โฟลเดอร์ <uid>/)
--      ผู้ใช้ยังแก้ตาราง profiles ตรงๆ ไม่ได้ → ใช้ฟังก์ชัน set_my_avatar ที่แก้ได้แค่ avatar_url ของตัวเอง
-- ───────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "avatars: approved users upload own folder" on storage.objects;
create policy "avatars: approved users upload own folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
    and public.is_approved()
  );

-- เห็น/ลบได้เฉพาะไฟล์ในโฟลเดอร์ตัวเอง (ใช้ลบรูปเก่า) — คนทั่วไปดูรูปผ่าน public URL
drop policy if exists "avatars: read own folder" on storage.objects;
create policy "avatars: read own folder" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars: delete own folder" on storage.objects;
create policy "avatars: delete own folder" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- p_url = public URL ของรูปในโฟลเดอร์ตัวเอง หรือ null = กลับไปใช้รูปเริ่มต้น
create or replace function public.set_my_avatar(p_url text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_approved() then
    raise exception 'not allowed';
  end if;
  if p_url is not null and p_url !~ ('^https://[a-z0-9]+[.]supabase[.]co/storage/v1/object/public/avatars/'
                                     || auth.uid()::text || '/[A-Za-z0-9._-]+$') then
    raise exception 'invalid avatar url';
  end if;
  update public.profiles set avatar_url = p_url where id = auth.uid();
end;
$$;


-- ───────────────────────────────────────────────────────────────
--  4c. ผู้จองยกเลิกการจองของตัวเอง
--      ผู้ใช้ยังแก้ตาราง bookings ตรงๆ ไม่ได้ → ฟังก์ชันนี้เปลี่ยนได้แค่สถานะเป็น Cancelled ของตัวเอง ก่อนถึงเวลามิสซา
-- ───────────────────────────────────────────────────────────────
alter table public.bookings drop constraint if exists bookings_status_check;
alter table public.bookings add constraint bookings_status_check
  check (status in ('Pending', 'On Review', 'Approved', 'Rejected', 'Cancelled'));

create or replace function public.cancel_my_booking(p_id text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_approved() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  update public.bookings set status = 'Cancelled'
   where id = p_id and user_id = auth.uid()
     and status in ('Pending', 'On Review', 'Approved')
     and scheduled_time > now();
  if not found then
    raise exception 'booking cannot be cancelled' using errcode = 'P0002';
  end if;
end;
$$;


-- ───────────────────────────────────────────────────────────────
--  4d. แอดมินรีเซ็ตรหัสผ่านให้สมาชิก
--      คืนรหัสชั่วคราวครั้งเดียว (ไม่เก็บไว้ที่ไหน) ออกจากระบบทุกเครื่อง แล้วเว็บบังคับตั้งรหัสใหม่
--      รีเซ็ตแอดมินด้วยกันไม่ได้ กันการยึดบัญชี → ทำที่ Supabase → Authentication → Users
-- ───────────────────────────────────────────────────────────────
create extension if not exists pgcrypto with schema extensions;

alter table public.profiles add column if not exists must_change_password boolean not null default false;

create or replace function public.reset_password(p_user uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  temp text;
begin
  if not public.is_admin()
     or not exists (select 1 from public.profiles where id = p_user and role <> 'admin') then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  temp := encode(extensions.gen_random_bytes(8), 'hex');   -- 64 บิต
  update auth.users
     set encrypted_password = extensions.crypt(temp, extensions.gen_salt('bf', 10)), updated_at = now()
   where id = p_user;
  delete from auth.sessions where user_id = p_user;
  update public.profiles set must_change_password = true where id = p_user;
  return temp;
end;
$$;

-- หน้า account เรียกหลังเปลี่ยนรหัสสำเร็จ
create or replace function public.password_changed()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles set must_change_password = false where id = auth.uid();
$$;

revoke execute on function public.cancel_my_booking(text), public.reset_password(uuid), public.password_changed()
  from public, anon;
grant execute on function public.cancel_my_booking(text), public.reset_password(uuid), public.password_changed()
  to authenticated;


-- ───────────────────────────────────────────────────────────────
--  5. API GRANTS — ให้สิทธิ์เท่าที่หน้าเว็บใช้ (ไม่พึ่งค่า "Grant API access automatically")
--     แถวไหนเห็น/แก้ได้ ยังถูกกรองด้วย RLS ข้างบนอีกชั้น
-- ───────────────────────────────────────────────────────────────
grant usage on schema public to anon, authenticated;

revoke all on public.profiles, public.bookings, public.announcements from anon, authenticated;

grant select, update                 on public.profiles      to authenticated;
grant select, insert, update, delete on public.bookings      to authenticated;
grant select                         on public.announcements to anon;
grant select, insert, update, delete on public.announcements to authenticated;

grant execute on function public.is_admin()    to anon, authenticated;
grant execute on function public.is_approved() to anon, authenticated;
revoke execute on function public.set_my_avatar(text) from public, anon;
grant execute on function public.set_my_avatar(text) to authenticated;


-- ═══════════════════════════════════════════════════════════════
--  ตั้งแอดมินคนแรก (รันแยกหลังสมัครผ่านหน้าเว็บแล้ว — เปลี่ยน YOUR_USERNAME):
--
--  update public.profiles
--     set role = 'admin', status = 'approved', title = 'Administrator'
--   where lower(username) = lower('YOUR_USERNAME');
-- ═══════════════════════════════════════════════════════════════
