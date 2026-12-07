/* ─────────────────────────────────────────────────────────
   SPB-PMB — Supabase config
   ใส่ค่าจาก Supabase Dashboard → Project Settings → API
   - SUPABASE_URL      : Project URL
   - SUPABASE_ANON_KEY : "anon" / "publishable" key (เปิดเผยได้ — สิทธิ์คุมด้วย RLS)
   ⚠️ ห้ามใส่ service_role / secret key ที่นี่เด็ดขาด
───────────────────────────────────────────────────────── */
const SUPABASE_URL      = 'https://mqidsnwkzfguapusmamj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_gs3YikFkqmcLtWgID8-S5g_4gSbgE1i';

/* ผู้ใช้ล็อกอินด้วย username — ระบบแปลงเป็นอีเมลภายใน <username>@AUTH_EMAIL_DOMAIN
   ไม่มีการส่งอีเมลจริง (ต้องปิด "Confirm email" ใน Supabase)
   ⚠️ ถ้าเปลี่ยนค่านี้หลังมีผู้ใช้แล้ว ผู้ใช้เดิมจะล็อกอินไม่ได้ */
const AUTH_EMAIL_DOMAIN = 'spb-pmb.local';
