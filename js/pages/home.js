/* home.html — แดชบอร์ดของบาทหลวง */
let me = null;

/** เงื่อนไขเดียวกับ cancel_my_booking() ในฐานข้อมูล */
function canCancel(b) {
  return ['Pending', 'On Review', 'Approved'].includes(b.status) && new Date(b.scheduled_time) > new Date();
}

async function cancelBooking(btn) {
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
  await loadData();   // แสดงสถานะล่าสุด ไม่ว่าจะสำเร็จหรือไม่
}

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
      <td><div class="actions"><a class="btn btn--ghost btn--sm" href="document.html?id=${encodeURIComponent(item.id)}" aria-label="${esc(t('Open the document for {id}', { id: item.id }))}">${esc(t('Document'))}</a>${canCancel(item)
        ? `<button class="btn btn--danger btn--sm" type="button" data-cancel="${esc(item.id)}" aria-label="${esc(t('Cancel booking {id}', { id: item.id }))}">${esc(t('Cancel'))}</button>` : ''}</div></td>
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
  document.getElementById('booking-tbody').addEventListener('click', e => {
    const btn = e.target.closest('[data-cancel]');
    if (btn) cancelBooking(btn);
  });
  loadData();
});
