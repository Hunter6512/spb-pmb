/* ─────────────────────────────────────────────────────────
   SPB-PMB — shared helpers (โหลดหลัง supabase-js และ config.js)
───────────────────────────────────────────────────────── */
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const AVATAR_FALLBACK = 'https://www.w3schools.com/howto/img_avatar.png';
const USERNAME_RE     = /^[A-Za-z0-9._-]{3,32}$/;

/* สีสถานะตามสีอาภรณ์พิธีกรรม — ต้องตรงกับ --st-* ใน css/base.css */
const STATUS_CLASS = {
  'Pending':   'status--pending',
  'On Review': 'status--review',
  'Approved':  'status--approved',
  'Rejected':  'status--rejected',
  'Cancelled': 'status--cancelled'
};
const STATUS_COLOR = {
  'Pending':   '#4B3A78',
  'On Review': '#8E3550',
  'Approved':  '#24583A',
  'Rejected':  '#8A2623',
  'Cancelled': '#4A4F66'
};

/** <span class="status ..."> สำหรับใส่ในตาราง */
function statusTag(status) {
  const s = status || 'Pending';
  return `<span class="status ${STATUS_CLASS[s] || 'status--pending'}">${esc(statusName(s))}</span>`;
}

/* ค่าในฐานข้อมูลเป็นอังกฤษเสมอ — แปลเฉพาะตอนแสดง */
function statusName(status) {
  return t(status === 'On Review' ? 'On review' : status);
}

/** "ตำแหน่ง ชื่อ" ของผู้ประกอบพิธี (แถวจาก bookings หรือ bookings_public) */
function celebrantName(b) {
  const name = b.celebrant_roblox || '';
  const title = b.celebrant_title || (b.celebrant || '').slice(0, -name.length || undefined).trim();
  return [title && t(title), name].filter(Boolean).join(' ');
}

/** แถวว่าง / แถว error ในตาราง */
function emptyRow(cols, text, isError = false) {
  return `<tr><td colspan="${cols}" class="empty${isError ? ' empty--error' : ''}">${text}</td></tr>`;
}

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
  return isNaN(d) ? '' : d.toLocaleDateString(DATE_LOCALE, { day: '2-digit', month: 'short', year: 'numeric' });
}

function toggleLoader(show) {
  const el = document.getElementById('loader');
  if (el) el.classList.toggle('hidden', !show);
}

/** ปุ่ม Show / Hide ในช่องรหัสผ่าน */
function togglePw(id, btn) {
  const inp = document.getElementById(id);
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  if (btn) btn.textContent = t(show ? 'Hide' : 'Show');
}

/** แถบความแข็งแรงของรหัสผ่าน (#strength-fill, #strength-text) */
function checkStrength(pwd) {
  let level = 0;
  if (pwd.length >= 6)  level = 1;
  if (pwd.length >= 10) level = 2;
  if (pwd.length >= 6 && /[A-Z]/.test(pwd) && /[0-9]/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) level = 3;
  const labels = ['At least 6 characters.', 'Weak. A longer password is harder to guess.', 'Good.', 'Strong.'];
  document.getElementById('strength-fill').dataset.level = pwd ? level : 0;
  document.getElementById('strength-text').textContent = t(pwd ? labels[level] : labels[0]);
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
async function requireAuth({ admin = false, allowTemporaryPassword = false } = {}) {
  let profile = null;
  try { profile = await getCurrentProfile(); } catch (e) { console.error(e); }

  if (!profile || profile.status !== 'approved') {
    await sb.auth.signOut();
    window.location.href = 'login.html';
    return null;
  }
  if (profile.must_change_password && !allowTemporaryPassword) {   // แอดมินเพิ่งรีเซ็ตรหัสให้
    window.location.href = 'account.html';
    return null;
  }
  if (admin && profile.role !== 'admin') {
    alert(t('Only administrators can open this page.'));
    window.location.href = 'home.html';
    return null;
  }
  return profile;
}

/** ข้อความ error; ถ้าฟังก์ชันยังไม่มีในฐานข้อมูล บอกว่าต้องรันไฟล์ไหน */
function errorText(err) {
  if (err && err.code === 'PGRST202') return t('This is not set up on the server yet. An administrator needs to run supabase/003_cancel_and_reset.sql in Supabase.');
  return (err && err.message) || String(err);
}

async function logout() {
  if (!confirm(t('Log out of your account?'))) return;
  await sb.auth.signOut();
  window.location.href = 'index.html';
}

/** ใส่ชื่อ/รูป/ตำแหน่งใน navbar */
function fillUserNav(profile) {
  const name  = document.getElementById('p-name');
  const title = document.getElementById('p-title');
  const img   = document.getElementById('p-img');
  if (name)  name.textContent  = profile.display_name || profile.username;
  if (title) title.textContent = t(profile.title || profile.role);
  if (img)   img.src           = profile.avatar_url || AVATAR_FALLBACK;
  // ลิงก์ Administration เห็นเฉพาะแอดมิน (สิทธิ์จริงคุมด้วย RLS)
  document.querySelectorAll('[data-admin-only]').forEach(el => { el.hidden = profile.role !== 'admin'; });
}

/** แสดงข้อความใน .notice (type: error | success | info) */
function setNotice(el, text, type = 'error') {
  if (typeof el === 'string') el = document.getElementById(el);
  el.className = 'notice' + (text ? ' notice--' + type : '');
  el.textContent = text || '';
}

/* ─── FullCalendar ─── */
let cal = null;

function initCalendar(events, height = 480) {
  const el = document.getElementById('calendar');
  if (!el || typeof FullCalendar === 'undefined') return;
  if (cal) cal.destroy();
  cal = new FullCalendar.Calendar(el, {
    height: height,
    locale: DATE_LOCALE,
    buttonText: { today: t('Today') },
    buttonHints: { prev: t('Previous'), next: t('Next'), today: t('Today') },
    allDayText: t('All day'),
    noEventsText: t('No Masses in this period.'),
    moreLinkText: n => t('+{n} more', { n }),
    initialView: 'dayGridMonth',
    eventDisplay: 'block',
    displayEventTime: true,
    eventTimeFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
    headerToolbar: { left: 'prev,next today', center: 'title', right: '' },
    events: events || [],
    eventClick: info => {
      alert(`📋 ${info.event.title}\n🕐 ${info.event.start.toLocaleString(DATE_LOCALE, { dateStyle: 'long', timeStyle: 'short' })}`);
    }
  });
  cal.render();
}

function setCalView(view, btn) {
  btn.closest('.segmented').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  if (cal) cal.changeView(view);
}

/** แถวจาก bookings_public → events ของ FullCalendar */
function toCalendarEvents(rows) {
  return (rows || [])
    .filter(r => r.scheduled_time && r.status !== 'Cancelled')
    .map(r => ({
      id:              r.id,
      title:           `${t(r.mass_type || 'Mass')} — ${celebrantName(r) || '-'}`,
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

/* ─── ยกเลิกการจองของตัวเอง (home, register-mass) ─── */
/** เงื่อนไขเดียวกับ cancel_my_booking() ในฐานข้อมูล */
function canCancel(b) {
  return ['Pending', 'On Review', 'Approved'].includes(b.status) && new Date(b.scheduled_time) > new Date();
}

function cancelButton(b) {
  return canCancel(b)
    ? `<button class="btn btn--danger btn--sm" type="button" data-cancel="${esc(b.id)}" aria-label="${esc(t('Cancel booking {id}', { id: b.id }))}">${esc(t('Cancel'))}</button>` : '';
}

async function cancelBooking(btn, reload) {
  const id = btn.dataset.cancel;
  if (!confirm(id + '\n' + t('Cancel this booking? The administrators will see that you cancelled it. To celebrate after all, you must book again.'))) return;
  btn.disabled = true;
  setNotice('page-msg', '');
  try {
    const { error } = await sb.rpc('cancel_my_booking', { p_id: id });
    if (error) throw error;
    setNotice('page-msg', t('Booking {id} was cancelled.', { id }), 'success');
  } catch (err) {
    console.error(err);
    setNotice('page-msg', err.code === 'P0002' ? t('This booking can no longer be cancelled.') : t('The booking was not cancelled') + ': ' + errorText(err));
  }
  await reload();   // แสดงสถานะล่าสุด ไม่ว่าจะสำเร็จหรือไม่
}

/** ปุ่มใน #booking-tbody; ผลลัพธ์แสดงใน #page-msg */
function enableCancelButtons(reload) {
  document.getElementById('booking-tbody').addEventListener('click', e => {
    const btn = e.target.closest('[data-cancel]');
    if (btn) cancelBooking(btn, reload);
  });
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

/** รายการประกาศ (ใช้ทั้งหน้า index และ home) */
function renderAnnouncements(listId, data) {
  const list = document.getElementById(listId);
  if (!data.length) {
    list.innerHTML = `<p class="empty">${esc(t('No announcements right now.'))}</p>`;
    return;
  }
  list.innerHTML = data.map(a => `
    <article class="notice-item">
      <time class="notice-item__date" datetime="${esc(a.date)}">${esc(fmtDate(a.date))}</time>
      <div>
        <h3 class="notice-item__title">${esc(a.title || t('Untitled'))} <span class="tag">${esc(t(a.tag || 'Notice'))}</span></h3>
        <p class="notice-item__body">${esc(a.content)}</p>
      </div>
    </article>`).join('');
}

function showAnnouncementsError(listId) {
  document.getElementById(listId).innerHTML =
    `<p class="empty">${esc(t('Announcements could not be loaded. Refresh the page to try again.'))}</p>`;
}
