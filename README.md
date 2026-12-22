# SPB-PMB — St. Peter's Basilica Priest Mass Booking Portal

เว็บจองมิสซาสำหรับบาทหลวง — static site บน **GitHub Pages** ใช้ **Supabase** เป็นฐานข้อมูล, ระบบล็อกอิน และที่เก็บรูป

| หน้า | ใครเข้าได้ | ทำอะไร |
|---|---|---|
| `index.html` | ทุกคน | ประกาศ, ปฏิทิน, ตารางการจอง, สถิติ |
| `login.html` / `register.html` | ทุกคน | ล็อกอิน / สมัคร (ต้องรอแอดมินอนุมัติ) |
| `home.html` | บาทหลวงที่อนุมัติแล้ว | ประกาศ, ปฏิทิน, การจองของฉัน, ยกเลิกการจองที่ยังไม่ถึงเวลา |
| `register-mass.html` | บาทหลวงที่อนุมัติแล้ว | จองมิสซา + อัปโหลดรูป + ยกเลิกการจองของตัวเอง |
| `document.html?id=BK-...` | เจ้าของการจอง + แอดมิน | เอกสารการจอง 1 รายการ พิมพ์ / บันทึกเป็น PDF (A4) — เปิดจากปุ่ม **Document** ใน Dashboard หรือ Admin |
| `account.html` | ทุกคนที่ล็อกอินแล้ว | เปลี่ยนรูปโปรไฟล์ + เปลี่ยนรหัสผ่านตัวเอง (ต้องใส่รหัสเดิม) — กดชื่อตัวเองที่มุมขวาบน |
| `admin.html` | แอดมิน | จัดการประกาศ, เปลี่ยนสถานะการจอง, ลบการจอง (ลบแล้วกู้คืนไม่ได้), อนุมัติสมาชิก, รีเซ็ตรหัสผ่านสมาชิก |

## โครงสร้าง

```
index.html, login.html, ...   หน้าเว็บ
css/base.css                  สี ฟอนต์ ปุ่ม ฟอร์ม ตาราง ใช้ร่วมทุกหน้า
css/landing.css               หน้าแรก (index)
css/auth.css                  หน้า login / register
css/app.css                   หน้า dashboard / จองมิสซา / admin
css/document.css              หน้าเอกสารการจอง + รูปแบบตอนพิมพ์ A4
js/config.js                  ← ใส่ Supabase URL + anon key ที่นี่
js/i18n.js                    คำแปล 6 ภาษา (อังกฤษ ไทย อิตาลี เวียดนาม โครเอเชีย สเปน) + เมนูเลือกภาษา
js/app.js                     ตัวช่วยที่ใช้ร่วมกัน (client, auth, escape, ปฏิทิน)
js/pages/*.js                 สคริปต์ของแต่ละหน้า
assets/login-bg.jpg           รูปพื้นหลัง (หน้าแรก, login, register)
assets/favicon.svg            ไอคอนแท็บ
supabase/schema.sql           ตาราง + สิทธิ์ (RLS) + storage — รันใน Supabase
supabase/002_avatars.sql      ส่วนรูปโปรไฟล์ (มีใน schema.sql แล้ว) — สำหรับโปรเจกต์ที่ติดตั้งก่อน 2026-12-07
supabase/003_cancel_and_reset.sql  ยกเลิกการจอง + รีเซ็ตรหัส (มีใน schema.sql แล้ว) — สำหรับโปรเจกต์ที่ติดตั้งก่อน 2026-12-23
```

## ความปลอดภัย

- รหัสผ่านเก็บใน **Supabase Auth** (bcrypt) — ไม่มีในตารางของเรา
- สิทธิ์บังคับด้วย **Row Level Security** ในฐานข้อมูล ไม่ใช่ที่หน้าเว็บ:
  - ผู้ใช้เห็นเฉพาะ profile / การจองของตัวเอง; แอดมินเห็นทั้งหมด
  - เฉพาะแอดมินที่เปลี่ยนสถานะการจอง, อนุมัติสมาชิก, แก้ประกาศได้
  - ข้อมูลผู้จอง (title / roblox / rank) ฐานข้อมูลเติมจาก profile — ปลอมจาก browser ไม่ได้
  - หน้าสาธารณะอ่านผ่าน view `bookings_public` ซึ่งไม่มี notes / admin note
- `anon key` ใน `js/config.js` **เปิดเผยได้** (ออกแบบมาให้อยู่ฝั่ง browser) — แต่ **ห้าม** ใส่ `service_role` key

---

## ติดตั้ง (ครั้งแรก)

### 1. สร้าง Supabase project
1. ไปที่ <https://supabase.com> → **New project** (เลือก region ใกล้ผู้ใช้ เช่น Singapore)
2. **SQL Editor** → New query → วางทั้งไฟล์ `supabase/schema.sql` → **Run**
3. **Authentication → Sign In / Providers → Email**:
   - เปิด **Enable Email provider**
   - **ปิด "Confirm email"** ← สำคัญ (ระบบใช้อีเมลภายใน `<username>@spb-pmb.local` ที่รับเมลไม่ได้)
4. **Project Settings → API** → คัดลอก **Project URL** และ **anon / publishable key**

### 2. ใส่ค่าใน `js/config.js`
```js
const SUPABASE_URL      = 'https://xxxx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJ...';
```
commit + push แล้ว GitHub Pages จะอัปเดตเอง

### 3. ตั้งแอดมินคนแรก
1. เปิดเว็บ → **Register** สมัครด้วย username ของคุณ
2. Supabase → SQL Editor → รัน (เปลี่ยน `YOUR_USERNAME`):
   ```sql
   update public.profiles
      set role = 'admin', status = 'approved', title = 'Administrator'
    where lower(username) = lower('YOUR_USERNAME');
   ```
3. ล็อกอิน → จะเข้าหน้า Admin; สมาชิกคนอื่นอนุมัติผ่านแท็บ **Members**

### ตั้งค่าบาทหลวงระดับสูง / รูปโปรไฟล์
แก้ได้ใน Supabase → **Table Editor → profiles**:
`role` (`priest` / `bishop` / `archbishop` / `cardinal` / `admin`), `title`, `roblox_username`, `display_name`, `avatar_url` (ลิงก์รูป)

## ทดลองในเครื่อง
ต้องเปิดผ่าน web server (เปิดไฟล์ตรงๆ แบบ `file://` จะใช้ไม่ได้):
```bash
npx serve .        # หรือ: python -m http.server 8000
```

## ภาษา
เว็บเลือกภาษาตามเบราว์เซอร์ และเปลี่ยนได้จากเมนูที่แถบบน ข้อความที่คนพิมพ์เอง (ประกาศ หมายเหตุ) ไม่ถูกแปล
แก้คำแปล: หาข้อความในตาราง `STRINGS` ของ `js/i18n.js`

## ข้อจำกัด / สิ่งที่ยังไม่มี
- **ลบการจองแล้วรูปที่แนบไว้ยังอยู่** ใน Supabase → Storage → `mass-photos` (ลบเองได้ที่นั่น)
- **ลืมรหัสผ่าน:** ไม่มีอีเมลจริง — แอดมินรีเซ็ตให้ได้ที่ Admin → แท็บ **Members** (รหัสชั่วคราวแสดงครั้งเดียว) ส่วนแอดมินลืมรหัส ต้องแก้ที่ Supabase → Authentication → Users
- **แจ้งเตือนอีเมลแอดมิน** (ของเดิมใน Apps Script) ยังไม่ได้ย้าย — ทำต่อได้ด้วย Database Webhook / Edge Function
- ตาราง `Liturgical_Ordo` จาก Google Sheet เดิมยังไม่ได้ย้าย (โค้ดเดิมก็ไม่ได้ใช้)
- ถ้า Supabase ไม่ยอมรับโดเมน `spb-pmb.local` ตอนสมัคร ให้เปลี่ยน `AUTH_EMAIL_DOMAIN` ใน `js/config.js` (ทำก่อนมีผู้ใช้)
