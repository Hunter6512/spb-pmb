/* index.html — หน้าสาธารณะ */

function renderStats(data) {
  animateNum('stat-total',    data.length);
  animateNum('stat-approved', data.filter(d => d.status === 'Approved').length);
  animateNum('stat-pending',  data.filter(d => d.status === 'Pending' || d.status === 'On Review').length);
  animateNum('stat-priests',  new Set(data.map(d => d.celebrant_roblox).filter(Boolean)).size);
}

function animateNum(id, target) {
  const el = document.getElementById(id);
  let cur = 0;
  const step = Math.max(1, Math.ceil(target / 30));
  if (!target) { el.textContent = 0; return; }
  const t = setInterval(() => {
    cur = Math.min(cur + step, target);
    el.textContent = cur;
    if (cur >= target) clearInterval(t);
  }, 40);
}

function renderBookings(data) {
  const tbody = document.getElementById('booking-tbody');
  if (!data.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="table-loading">No records found.</td></tr>';
    return;
  }
  tbody.innerHTML = data.map(item => `
    <tr>
      <td><span class="id-badge">${esc(item.id)}</span></td>
      <td style="font-size:0.78rem;">${esc(fmtDateTime(item.scheduled_time))}</td>
      <td style="font-size:0.78rem;">${esc(item.mass_type || '—')}</td>
      <td style="font-size:0.78rem;">${esc(item.celebrant || '—')}</td>
      <td><span class="badge-status ${STATUS_BADGE[item.status] || 'badge-pending'}">${esc(item.status)}</span></td>
    </tr>`).join('');
}

async function loadPublicData() {
  try {
    const data = await fetchPublicBookings();
    renderBookings(data);
    initCalendar(toCalendarEvents(data));
    renderStats(data);
  } catch (e) {
    console.error(e);
    document.getElementById('booking-tbody').innerHTML =
      '<tr><td colspan="5" class="table-loading" style="color:#dc3545;">Failed to load data.</td></tr>';
    initCalendar([]);
  }
}

async function loadAnnouncements() {
  try {
    renderAnnouncementCards('announce-grid', await fetchAnnouncements(), 'announce-empty', true);
  } catch (e) {
    console.error(e);
    document.getElementById('announce-grid').innerHTML =
      '<div class="announce-empty">Could not load announcements.</div>';
  }
}

function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
  initReveal();
  loadPublicData();
  loadAnnouncements();
});
