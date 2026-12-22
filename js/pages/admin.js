/* admin.html — แผงควบคุมแอดมิน
   ทุกการแก้ไขถูกตรวจสิทธิ์ซ้ำด้วย RLS (public.is_admin()) ในฐานข้อมูล */
let me = null;
const ADMIN_STATUSES = ['Pending', 'On Review', 'Approved', 'Rejected'];

function switchTab(tab, btn) {
  document.querySelectorAll('.tab-panel').forEach(p => { p.hidden = p.id !== tab; });
  document.querySelectorAll('.tabs [role="tab"]').forEach(b => b.setAttribute('aria-selected', String(b === btn)));
  if (tab === 'bookings')           loadBookings();
  else if (tab === 'registrations') loadPendingRegistrations();
  else if (tab === 'announcements') loadAnnouncements();
}

/** เรียกงาน async พร้อม loader และแจ้ง error */
async function withLoader(fn, failText) {
  toggleLoader(true);
  try {
    await fn();
  } catch (err) {
    console.error(err);
    alert(failText + ': ' + (err.message || err));
  } finally {
    toggleLoader(false);
  }
}

/* ─── ANNOUNCEMENTS ─── */
async function submitAnnouncement(e) {
  e.preventDefault();
  const msg = document.getElementById('announce-msg');
  toggleLoader(true);
  try {
    const { error } = await sb.from('announcements').insert({
      title:   document.getElementById('ann-title').value.trim(),
      content: document.getElementById('ann-content').value.trim(),
      date:    document.getElementById('ann-date').value,
      tag:     document.getElementById('ann-tag').value.trim() || 'Notice',
      active:  document.getElementById('ann-active').checked
    });
    if (error) throw error;
    setNotice(msg, 'Announcement published.', 'success');
    document.getElementById('announceForm').reset();
    document.getElementById('ann-date').valueAsDate = new Date();
    loadAnnouncements();
  } catch (err) {
    console.error(err);
    setNotice(msg, 'The announcement was not published: ' + (err.message || err), 'error');
  } finally {
    toggleLoader(false);
  }
}

async function loadAnnouncements() {
  const tbody = document.getElementById('announce-tbody');
  try {
    const data = await fetchAnnouncements({ activeOnly: false });
    if (!data.length) {
      tbody.innerHTML = emptyRow(5, 'No announcements yet. Write the first one with the form.');
      return;
    }
    tbody.innerHTML = data.map(a => `
      <tr>
        <td><strong>${esc(a.title)}</strong></td>
        <td><span class="tag">${esc(a.tag)}</span></td>
        <td class="when">${esc(fmtDate(a.date))}</td>
        <td>
          <button class="toggle-active" type="button" data-action="toggle-ann" data-id="${esc(a.id)}" data-active="${a.active}"
                  title="${a.active ? 'Hide from the public' : 'Show to the public'}">
            ${a.active ? '<span class="status status--approved">Published</span>' : '<span class="status status--pending">Hidden</span>'}
          </button>
        </td>
        <td><button class="btn btn--danger btn--sm" type="button" data-action="delete-ann" data-id="${esc(a.id)}">Delete</button></td>
      </tr>`).join('');
  } catch (err) {
    console.error(err);
    tbody.innerHTML = emptyRow(5, 'Announcements could not be loaded. Refresh the page to try again.', true);
  }
}

function deleteAnnouncement(id) {
  if (!confirm('Delete this announcement? This cannot be undone.')) return;
  withLoader(async () => {
    const { error } = await sb.from('announcements').delete().eq('id', id);
    if (error) throw error;
    loadAnnouncements();
  }, 'The announcement was not deleted');
}

function toggleAnnouncement(id, active) {
  withLoader(async () => {
    const { error } = await sb.from('announcements').update({ active: !active }).eq('id', id);
    if (error) throw error;
    loadAnnouncements();
  }, 'The announcement was not updated');
}

/* ─── BOOKINGS ─── */
async function loadBookings() {
  const tbody = document.getElementById('booking-tbody');
  try {
    const { data, error } = await sb.from('bookings').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    if (!data.length) {
      tbody.innerHTML = emptyRow(7, 'No bookings yet.');
      return;
    }
    tbody.innerHTML = data.map(item => {
      const opts = ADMIN_STATUSES
        .map(s => `<option value="${s}" ${item.status === s ? 'selected' : ''}>${s === 'On Review' ? 'On review' : s}</option>`).join('');
      const celebrant = [item.celebrant_title, item.celebrant_roblox].filter(Boolean).join(' ') || '—';
      const ministers = [
        ['cross bearer', item.cross_bearer], ['MC', item.mc_count], ['thurifer', item.thurifer_count],
        ['candle bearer', item.candle_bearers], ['server', item.altar_boys], ['deacon', item.deacons]
      ].filter(([, n]) => n > 0).map(([label, n]) => `${n} ${label}${n === 1 ? '' : 's'}`).join(', ');
      const meta = [
        item.organization ? esc(item.organization) : '',
        ministers ? esc(ministers) : '',
        item.notes ? `“${esc(item.notes)}”` : '',
        item.photo_url ? `<a href="${esc(item.photo_url)}" target="_blank" rel="noopener">View photo</a>` : ''
      ].filter(Boolean).map(x => `<div>${x}</div>`).join('');
      return `
        <tr>
          <td class="id">${esc(item.id)}</td>
          <td class="when">${esc(fmtDateTime(item.scheduled_time))}</td>
          <td>${esc(item.mass_type)}${meta ? `<div class="booking-meta">${meta}</div>` : ''}</td>
          <td>${esc(celebrant)}</td>
          <td>${statusTag(item.status)}</td>
          <td>
            <div class="controls">
              <label class="visually-hidden" for="st-${esc(item.id)}">New status</label>
              <select class="input input--sm js-status" id="st-${esc(item.id)}">${opts}</select>
              <label class="visually-hidden" for="nt-${esc(item.id)}">Note to the celebrant</label>
              <textarea class="input input--sm js-note" id="nt-${esc(item.id)}" rows="2" placeholder="Note to the celebrant">${esc(item.admin_note || '')}</textarea>
            </div>
          </td>
          <td>
            <div class="actions">
              <button class="btn btn--primary btn--sm" type="button" data-action="save-booking" data-id="${esc(item.id)}">Save</button>
              <a class="btn btn--ghost btn--sm" href="document.html?id=${encodeURIComponent(item.id)}" target="_blank" rel="noopener" aria-label="Open the document for ${esc(item.id)}">Document</a>
            </div>
          </td>
        </tr>`;
    }).join('');
  } catch (err) {
    console.error(err);
    tbody.innerHTML = emptyRow(7, 'Bookings could not be loaded. Refresh the page to try again.', true);
  }
}

function saveBookingStatus(id, row) {
  const status = row.querySelector('.js-status').value;
  const note   = row.querySelector('.js-note').value.trim();
  withLoader(async () => {
    const { error } = await sb.from('bookings').update({ status: status, admin_note: note || null }).eq('id', id);
    if (error) throw error;
    loadBookings();
  }, 'The booking was not saved');
}

/* ─── NEW MEMBERS ─── */
function setPendingCount(n) {
  const el = document.getElementById('pending-count');
  el.textContent = n;
  el.hidden = !n;
}

async function loadPendingRegistrations() {
  const tbody = document.getElementById('pending-tbody');
  try {
    const { data, error } = await sb.from('profiles')
      .select('id, username, discord, created_at')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });
    if (error) throw error;
    setPendingCount(data.length);
    if (!data.length) {
      tbody.innerHTML = emptyRow(4, 'No one is waiting for approval.');
      return;
    }
    tbody.innerHTML = data.map(r => `
      <tr>
        <td><strong>${esc(r.username)}</strong></td>
        <td>${esc(r.discord || '—')}</td>
        <td class="when">${esc(fmtDateTime(r.created_at))}</td>
        <td>
          <div class="actions">
            <button class="btn btn--approve btn--sm" type="button" data-action="approve" data-id="${esc(r.id)}" data-name="${esc(r.username)}">Approve</button>
            <button class="btn btn--danger btn--sm"  type="button" data-action="reject"  data-id="${esc(r.id)}" data-name="${esc(r.username)}">Decline</button>
          </div>
        </td>
      </tr>`).join('');
  } catch (err) {
    console.error(err);
    tbody.innerHTML = emptyRow(4, 'Requests could not be loaded. Refresh the page to try again.', true);
  }
}

function setRegistrationStatus(id, username, status) {
  const verb = status === 'approved' ? 'Approve' : 'Decline';
  if (!confirm(`${verb} ${username}?`)) return;
  withLoader(async () => {
    const { error } = await sb.from('profiles').update({ status: status }).eq('id', id);
    if (error) throw error;
    loadPendingRegistrations();
  }, `${username} was not ${status === 'approved' ? 'approved' : 'declined'}`);
}

/* ─── ปุ่มในตาราง (event delegation — ไม่ฝังข้อมูลผู้ใช้ลง onclick) ─── */
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const id = btn.dataset.id;
  switch (btn.dataset.action) {
    case 'delete-ann':   deleteAnnouncement(id); break;
    case 'toggle-ann':   toggleAnnouncement(id, btn.dataset.active === 'true'); break;
    case 'save-booking': saveBookingStatus(id, btn.closest('tr')); break;
    case 'approve':      setRegistrationStatus(id, btn.dataset.name, 'approved'); break;
    case 'reject':       setRegistrationStatus(id, btn.dataset.name, 'rejected'); break;
  }
});

document.addEventListener('DOMContentLoaded', async () => {
  me = await requireAuth({ admin: true });
  if (!me) return;
  fillUserNav(me);
  document.getElementById('ann-date').valueAsDate = new Date();
  loadBookings();
  // นับคำขอสมาชิกใหม่ไว้แสดงบนแท็บ
  sb.from('profiles').select('id', { count: 'exact', head: true }).eq('status', 'pending')
    .then(({ count }) => setPendingCount(count || 0));
});
