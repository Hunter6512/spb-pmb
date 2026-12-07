/* ─────────────────────────────────────────────────────────
   SPB-PMB — shared helpers (โหลดหลัง supabase-js และ config.js)
───────────────────────────────────────────────────────── */
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const AVATAR_FALLBACK = 'https://www.w3schools.com/howto/img_avatar.png';
const USERNAME_RE     = /^[A-Za-z0-9._-]{3,32}$/;

const STATUS_BADGE = {
  'Pending':   'badge-pending',
  'Approved':  'badge-approved',
  'Rejected':  'badge-rejected',
  'On Review': 'badge-review'
};
const STATUS_COLOR = {
  'Approved':  '#198754',
  'Pending':   '#d97706',
  'On Review': '#3730a3',
  'Rejected':  '#dc3545'
};

/** Escape ข้อความก่อนใส่ลง innerHTML (กัน XSS) */
function esc(value) {
  return String(value === null || value === undefined ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** username → อีเมลภายในสำหรับ Supabase Auth */
function usernameToEmail(username) {
  return username.trim().toLowerCase() + '@' + AUTH_EMAIL_DOMAIN;
}

/** แสดงวันเวลาเป็น yyyy-MM-dd HH:mm ตามเวลาเครื่องผู้ดู */
function fmtDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d)) return '—';
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function fmtDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + (dateStr.length === 10 ? 'T00:00:00' : ''));
  return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function toggleLoader(show) {
  const el = document.getElementById('loader');
  if (el) el.classList.toggle('hidden', !show);
}

/** อ่าน profile ของผู้ที่ล็อกอินอยู่ (null = ยังไม่ล็อกอิน) */
async function getCurrentProfile() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return null;
  const { data, error } = await sb.from('profiles').select('*').eq('id', session.user.id).single();
  if (error) throw error;
  return data;
}

/**
 * ใช้ต้นหน้าที่ต้องล็อกอิน — ไม่ผ่านจะพาไปหน้า login
 * หมายเหตุ: นี่เป็นแค่ UX; สิทธิ์จริงบังคับด้วย RLS ในฐานข้อมูล
 */
async function requireAuth({ admin = false } = {}) {
  let profile = null;
  try { profile = await getCurrentProfile(); } catch (e) { console.error(e); }

  if (!profile || profile.status !== 'approved') {
    await sb.auth.signOut();
    window.location.href = 'login.html';
    return null;
  }
  if (admin && profile.role !== 'admin') {
    alert('Admin access required.');
    window.location.href = 'home.html';
    return null;
  }
  return profile;
}

async function logout() {
  if (!confirm('Are you sure you want to logout?')) return;
  await sb.auth.signOut();
  window.location.href = 'index.html';
}

/** ใส่ชื่อ/รูป/ตำแหน่งใน navbar */
function fillUserNav(profile) {
  const name  = document.getElementById('p-name');
  const title = document.getElementById('p-title');
  const img   = document.getElementById('p-img');
  if (name)  name.textContent  = profile.display_name || profile.username;
  if (title) title.textContent = profile.title || profile.role;
  if (img)   img.src           = profile.avatar_url || AVATAR_FALLBACK;
}

/* ─── FullCalendar ─── */
let cal = null;

function initCalendar(events, height = 480) {
  const el = document.getElementById('calendar');
  if (!el || typeof FullCalendar === 'undefined') return;
  if (cal) cal.destroy();
  cal = new FullCalendar.Calendar(el, {
    height: height,
    initialView: 'dayGridMonth',
    headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
    events: events || [],
    eventClick: info => {
      alert(`📋 ${info.event.title}\n🕐 ${info.event.start.toLocaleString()}`);
    }
  });
  cal.render();
}

function setCalView(view, btn) {
  document.querySelectorAll('.cal-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  if (cal) cal.changeView(view);
}

/** แถวจาก bookings_public → events ของ FullCalendar */
function toCalendarEvents(rows) {
  return (rows || [])
    .filter(r => r.scheduled_time)
    .map(r => ({
      id:              r.id,
      title:           `${r.mass_type || 'Mass'} — ${r.celebrant || '-'}`,
      start:           r.scheduled_time,
      backgroundColor: STATUS_COLOR[r.status] || '#0d47a1',
      borderColor:     STATUS_COLOR[r.status] || '#0d47a1'
    }));
}

/** อ่าน bookings ที่เปิดเผยได้ (ทุกคนอ่านได้) */
async function fetchPublicBookings() {
  const { data, error } = await sb
    .from('bookings_public')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/** อ่านประกาศ (คนทั่วไปได้เฉพาะ active — กรองด้วย RLS) */
async function fetchAnnouncements({ activeOnly = true } = {}) {
  let q = sb.from('announcements').select('*')
    .order('date', { ascending: false })
    .order('id',   { ascending: false });
  if (activeOnly) q = q.eq('active', true);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

/** การ์ดประกาศ (ใช้ทั้งหน้า index และ home) */
function renderAnnouncementCards(gridId, data, emptyClass, showDate) {
  const grid = document.getElementById(gridId);
  if (!data.length) {
    grid.innerHTML = `<div class="${emptyClass}">No announcements at this time.</div>`;
    return;
  }
  grid.innerHTML = data.map(a => `
    <div class="announce-card">
      <div class="announce-card-img">✦</div>
      <div class="announce-card-body">
        <span class="announce-tag">${esc(a.tag || 'Notice')}</span>
        <div class="announce-card-title">${esc(a.title || 'Untitled')}</div>
        <p class="announce-card-text">${esc(a.content)}</p>
        ${showDate ? `<div class="announce-card-date">📅 ${esc(fmtDate(a.date))}</div>` : ''}
      </div>
    </div>`).join('');
}
