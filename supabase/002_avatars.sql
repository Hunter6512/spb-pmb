-- รันไฟล์นี้ครั้งเดียวใน SQL Editor (โปรเจกต์ที่รัน schema.sql ไปก่อน 2026-12-07)
-- เนื้อหาเหมือนส่วน 4b ใน schema.sql — รันซ้ำได้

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

revoke execute on function public.set_my_avatar(text) from public, anon;
grant execute on function public.set_my_avatar(text) to authenticated;
