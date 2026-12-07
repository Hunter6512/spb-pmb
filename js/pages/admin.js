/* admin.html — แผงควบคุมแอดมิน
   ทุกการแก้ไขถูกตรวจสิทธิ์ซ้ำด้วย RLS (public.is_admin()) ในฐานข้อมูล */
let me = null;
const ADMIN_STATUSES = ['Pending', 'On Review', 'Approved', 'Rejected'];

function showMsg(id, text, type = 'success') {
  const el = document.getElementById(id);
  el.innerHTML = `<div class="alert alert-${type}">${esc(text)}</div>`;
  setTimeout(() => { el.innerHTML = ''; }, 5000);
}

function switchTab(tab, btn) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById(tab).classList.add('active');
  if (btn) btn.classList.add('active');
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
    showMsg('announce-msg', 'Announcement created successfully!', 'success');
    document.getElementById('announceForm').reset();
    document.getElementById('ann-date').valueAsDate = new Date();
    loadAnnouncements();
  } catch (err) {
    console.error(err);
    showMsg('announce-msg', 'Failed to create announcement: ' + (err.message || err), 'error');
  } finally {
    toggleLoader(false);
  }
}

async function loadAnnouncements() {
  const tbody = document.getElementById('announce-tbody');
  try {
    const data = await fetchAnnouncements({ activeOnly: false });
    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="5" class="table-loading">No announcements.</td></tr>';
      return;
    }
    tbody.innerHTML = data.map(a => `
      <tr>
        <td style="font-weight:700;">${esc(a.title)}</td>
        <td><span class="badge badge-review">${esc(a.tag)}</span></td>
        <td style="font-size:0.75rem;">${esc(fmtDate(a.date))}</td>
        <td>
          <button class="btn btn-small" data-action="toggle-ann" data-id="${esc(a.id)}" data-active="${a.active}"
                  title="Click to toggle" style="background:none;padding:0;">
            ${a.active ? '<span class="badge badge-approved">ACTIVE</span>' : '<span class="badge badge-pending">INACTIVE</span>'}
          </button>
        </td>
        <td><button class="btn btn-small btn-danger" data-action="delete-ann" data-id="${esc(a.id)}">Delete</button></td>
      </tr>`).join('');
  } catch (err) {
    console.error(err);
    tbody.innerHTML = '<tr><td colspan="5" class="table-loading" style="color:#dc3545;">Failed to load.</td></tr>';
  }
}

function deleteAnnouncement(id) {
  if (!confirm('Delete this announcement?')) return;
  withLoader(async () => {
    const { error } = await sb.from('announcements').delete().eq('id', id);
    if (error) throw error;
    loadAnnouncements();
  }, 'Failed to delete');
}

function toggleAnnouncement(id, active) {
  withLoader(async () => {
    const { error } = await sb.from('announcements').update({ active: !active }).eq('id', id);
    if (error) throw error;
    loadAnnouncements();
  }, 'Failed to update');
}

/* ─── BOOKINGS ─── */
function statusBadge(status) {
  const cls = { Approved: 'badge-approved', Pending: 'badge-pending', Rejected: 'badge-rejected' }[status] || 'badge-review';
  return `<span class="badge ${cls}">${esc(status)}</span>`;
}

async function loadBookings() {
  const tbody = document.getElementById('booking-tbody');
  try {
    const { data, error } = await sb.from('bookings').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="table-loading">No bookings.</td></tr>';
      return;
    }
    tbody.innerHTML = data.map(item => {
      const opts = ADMIN_STATUSES
        .map(s => `<option value="${s}" ${item.status === s ? 'selected' : ''}>${s}</option>`).join('');
      const celebrant = [item.celebrant_title, item.celebrant_roblox].filter(Boolean).join(' ') || '—';
      const extra = [
        item.organization ? `Org: ${esc(item.organization)}` : '',
        item.notes        ? `Notes: ${esc(item.notes)}`      : '',
        item.photo_url    ? `<a href="${esc(item.photo_url)}" target="_blank" rel="noopener">📷 Photo</a>` : ''
      ].filter(Boolean).join('<br>');
      return `
        <tr data-id="${esc(item.id)}">
          <td><span style="font-family:'Cinzel',serif;font-size:0.68rem;color:var(--primary);font-weight:700;">${esc(item.id)}</span></td>
          <td style="font-size:0.75rem;">${esc(fmtDateTime(item.scheduled_time))}</td>
          <td style="font-size:0.75rem;">${esc(item.mass_type)}${extra ? `<div style="font-size:0.68rem;color:#666;margin-top:4px;">${extra}</div>` : ''}</td>
          <td style="font-size:0.75rem;">${esc(celebrant)}</td>
          <td>${statusBadge(item.status)}</td>
          <td><select class="form-control js-status" style="font-size:0.72rem;padding:4px;">${opts}</select></td>
          <td><textarea class="form-control js-note" style="font-size:0.72rem;padding:4px;min-height:40px;" placeholder="Note...">${esc(item.admin_note || '')}</textarea></td>
          <td><button class="btn btn-small btn-success" data-action="save-booking" data-id="${esc(item.id)}">Save</button></td>
        </tr>`;
    }).join('');
  } catch (err) {
    console.error(err);
    tbody.innerHTML = '<tr><td colspan="8" class="table-loading" style="color:#dc3545;">Failed to load.</td></tr>';
  }
}

function saveBookingStatus(id, row) {
  const status = row.querySelector('.js-status').value;
  const note   = row.querySelector('.js-note').value.trim();
  withLoader(async () => {
    const { error } = await sb.from('bookings').update({ status: status, admin_note: note || null }).eq('id', id);
    if (error) throw error;
    loadBookings();
  }, 'Failed to save');
}

/* ─── PENDING REGISTRATIONS ─── */
async function loadPendingRegistrations() {
  const tbody = document.getElementById('pending-tbody');
  try {
    const { data, error } = await sb.from('profiles')
      .select('id, username, discord, created_at')
      .eq('status', 'pending')
      .order('created_at', { ascending: true });
    if (error) throw error;
    if (!data.length) {
      tbody.innerHTML = '<tr><td colspan="4" class="table-loading">No pending registrations.</td></tr>';
      return;
    }
    tbody.innerHTML = data.map(r => `
      <tr>
        <td style="font-weight:700;">${esc(r.username)}</td>
        <td style="font-size:0.75rem;">${esc(r.discord || '—')}</td>
        <td style="font-size:0.75rem;">${esc(fmtDateTime(r.created_at))}</td>
        <td>
          <button class="btn btn-small btn-success" data-action="approve" data-id="${esc(r.id)}" data-name="${esc(r.username)}">Approve</button>
          <button class="btn btn-small btn-danger"  data-action="reject"  data-id="${esc(r.id)}" data-name="${esc(r.username)}">Reject</button>
        </td>
      </tr>`).join('');
  } catch (err) {
    console.error(err);
    tbody.innerHTML = '<tr><td colspan="4" class="table-loading" style="color:#dc3545;">Failed to load.</td></tr>';
  }
}

function setRegistrationStatus(id, username, status) {
  const verb = status === 'approved' ? 'Approve' : 'Reject';
  if (!confirm(`${verb} ${username}?`)) return;
  withLoader(async () => {
    const { error } = await sb.from('profiles').update({ status: status }).eq('id', id);
    if (error) throw error;
    loadPendingRegistrations();
  }, `Failed to ${verb.toLowerCase()}`);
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
  loadAnnouncements();
});
