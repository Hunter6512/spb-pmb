-- รันไฟล์นี้ครั้งเดียวใน SQL Editor (โปรเจกต์ที่รัน schema.sql ไปก่อน 2026-12-23)
-- เนื้อหาเหมือนส่วน 4c และ 4d ใน schema.sql — รันซ้ำได้ ข้อมูลเดิมไม่หาย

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

-- ให้ API เห็นฟังก์ชันใหม่ทันที
notify pgrst, 'reload schema';

-- ผลที่ต้องเห็น: ทุกช่องเป็น true
select to_regprocedure('public.cancel_my_booking(text)') is not null as cancel_ready,
       to_regprocedure('public.reset_password(uuid)') is not null    as reset_ready,
       has_table_privilege('auth.users', 'UPDATE')                   as can_reset_password,
       has_table_privilege('auth.sessions', 'DELETE')                as can_sign_out_users;
