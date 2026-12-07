/* home.html — แดชบอร์ดของบาทหลวง */
let me = null;

function renderMyBookings(data) {
  const tbody = document.getElementById('booking-tbody');
  if (!data.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="table-loading">No bookings yet. <a href="register-mass.html" style="color:var(--primary);font-weight:700;">Create one</a></td></tr>';
    return;
  }
  tbody.innerHTML = data.map(item => `
    <tr>
      <td><span class="id-badge">${esc(item.id)}</span></td>
      <td style="font-size:0.76rem;">${esc(fmtDateTime(item.scheduled_time))}</td>
      <td style="font-size:0.76rem;">${esc(item.mass_type || '—')}</td>
      <td><span class="badge-status ${STATUS_BADGE[item.status] || 'badge-pending'}">${esc(item.status)}</span></td>
      <td style="font-size:0.75rem;">${item.admin_note ? `<small style="color:#666;">${esc(item.admin_note)}</small>` : '—'}</td>
    </tr>`).join('');
}

async function loadData() {
  try {
    const [announcements, publicBookings, mine] = await Promise.all([
      fetchAnnouncements(),
      fetchPublicBookings(),
      sb.from('bookings').select('*').eq('user_id', me.id).order('created_at', { ascending: false })
    ]);
    if (mine.error) throw mine.error;

    renderAnnouncementCards('announce-grid', announcements, 'announce-loading', false);
    initCalendar(toCalendarEvents(publicBookings.filter(b => b.status === 'Approved')));
    renderMyBookings(mine.data || []);
  } catch (e) {
    console.error(e);
    document.getElementById('announce-grid').innerHTML =
      '<div class="announce-loading" style="color:#dc3545;">Failed to load data.</div>';
    initCalendar([]);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  me = await requireAuth();
  if (!me) return;
  fillUserNav(me);
  document.getElementById('welcome-name').textContent =
    (me.display_name || me.username || 'Priest').split(' ')[0];
  loadData();
});
