/* index.html — หน้าสาธารณะ */

/** มิสซาที่อนุมัติแล้วครั้งถัดไป → ใส่ในซุ้มโค้งบน hero */
function renderNextMass(data) {
  const box  = document.getElementById('next-mass');
  const now  = Date.now();
  const next = data
    .filter(d => d.status === 'Approved' && d.scheduled_time && new Date(d.scheduled_time).getTime() >= now)
    .sort((a, b) => new Date(a.scheduled_time) - new Date(b.scheduled_time))[0];

  if (!next) {
    box.innerHTML = `
      <p class="arch__empty">No approved Mass is on the calendar yet.</p>
      <a href="login.html">Book the next one</a>`;
    return;
  }
  const when = new Date(next.scheduled_time).toLocaleString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'
  });
  box.innerHTML = `
    <p class="arch__type">${esc(next.mass_type)}</p>
    <p class="arch__when"><time datetime="${esc(next.scheduled_time)}">${esc(when)}</time></p>
    <p class="arch__who">${next.celebrant ? 'Celebrated by ' + esc(next.celebrant) : ''}</p>`;
}

/** ประโยคสรุปข้างปฏิทิน */
function renderSummary(data) {
  const approved  = data.filter(d => d.status === 'Approved').length;
  const waiting   = data.filter(d => d.status === 'Pending' || d.status === 'On Review').length;
  const priests   = new Set(data.map(d => d.celebrant_roblox).filter(Boolean)).size;
  const plural    = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  document.getElementById('schedule-summary').innerHTML = data.length
    ? `<strong>${plural(approved, 'Mass', 'Masses')}</strong> approved and <strong>${waiting}</strong> awaiting review, booked by ${plural(priests, 'celebrant', 'celebrants')}.`
    : 'Nothing has been booked yet.';
}

function renderBookings(data) {
  const tbody = document.getElementById('booking-tbody');
  if (!data.length) {
    tbody.innerHTML = emptyRow(5, 'No Masses have been booked yet.');
    return;
  }
  tbody.innerHTML = data.map(item => `
    <tr>
      <td class="id">${esc(item.id)}</td>
      <td class="when">${esc(fmtDateTime(item.scheduled_time))}</td>
      <td>${esc(item.mass_type || '—')}</td>
      <td>${esc(item.celebrant || '—')}</td>
      <td>${statusTag(item.status)}</td>
    </tr>`).join('');
}

async function loadPublicData() {
  try {
    const data = await fetchPublicBookings();
    renderNextMass(data);
    renderSummary(data);
    renderBookings(data);
    initCalendar(toCalendarEvents(data), 560);
  } catch (e) {
    console.error(e);
    document.getElementById('next-mass').innerHTML = '<p class="arch__empty">The schedule could not be loaded.</p>';
    document.getElementById('schedule-summary').textContent = 'The schedule could not be loaded. Refresh the page to try again.';
    document.getElementById('booking-tbody').innerHTML = emptyRow(5, 'Records could not be loaded. Refresh the page to try again.', true);
    initCalendar([], 560);
  }
}

async function loadAnnouncements() {
  try {
    renderAnnouncements('announce-list', await fetchAnnouncements());
  } catch (e) {
    console.error(e);
    showAnnouncementsError('announce-list');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadPublicData();
  loadAnnouncements();
});
