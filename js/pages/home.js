/* home.html — แดชบอร์ดของบาทหลวง */
let me = null;

function renderMyBookings(data) {
  const tbody = document.getElementById('booking-tbody');
  if (!data.length) {
    tbody.innerHTML = emptyRow(6, `${esc(t('You have no bookings yet.'))} <a href="register-mass.html">${esc(t('Book your first Mass'))}</a>`);
    return;
  }
  tbody.innerHTML = data.map(item => `
    <tr>
      <td class="id">${esc(item.id)}</td>
      <td class="when">${esc(fmtDateTime(item.scheduled_time))}</td>
      <td>${esc(t(item.mass_type || '—'))}</td>
      <td>${statusTag(item.status)}</td>
      <td class="muted">${item.admin_note ? esc(item.admin_note) : '—'}</td>
      <td><div class="actions"><a class="btn btn--ghost btn--sm" href="document.html?id=${encodeURIComponent(item.id)}" aria-label="${esc(t('Open the document for {id}', { id: item.id }))}">${esc(t('Document'))}</a>${cancelButton(item)}</div></td>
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

    renderAnnouncements('announce-list', announcements);
    initCalendar(toCalendarEvents(publicBookings.filter(b => b.status === 'Approved')), 520);
    renderMyBookings(mine.data || []);
  } catch (e) {
    console.error(e);
    showAnnouncementsError('announce-list');
    document.getElementById('booking-tbody').innerHTML =
      emptyRow(6, t('Bookings could not be loaded. Refresh the page to try again.'), true);
    initCalendar([], 520);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  me = await requireAuth();
  if (!me) return;
  fillUserNav(me);
  document.getElementById('welcome-name').textContent = me.display_name || me.username;
  enableCancelButtons(loadData);
  loadData();
});
