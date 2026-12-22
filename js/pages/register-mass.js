/* register-mass.html — จองมิสซา */
let me = null;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

function showMsg(text, type = 'error') {
  setNotice('msg', text, type);
}

function renderBookings(data, myIds) {
  const tbody = document.getElementById('booking-tbody');
  if (!data.length) {
    tbody.innerHTML = emptyRow(5, t('No Masses have been booked yet.'));
    return;
  }
  tbody.innerHTML = data.slice(0, 8).map(item => `
    <tr>
      <td class="when">${esc(fmtDateTime(item.scheduled_time))}</td>
      <td>${esc(t(item.mass_type || '—'))}</td>
      <td>${esc(celebrantName(item) || '—')}</td>
      <td>${statusTag(item.status)}</td>
      <td>${myIds.has(item.id) ? cancelButton(item) : ''}</td>
    </tr>`).join('');
}

async function loadData() {
  try {
    // ตารางสาธารณะไม่มี user_id จึงถามแยกว่ารายการไหนเป็นของเรา
    const [data, mine] = await Promise.all([
      fetchPublicBookings(),
      sb.from('bookings').select('id').eq('user_id', me.id)
    ]);
    if (mine.error) throw mine.error;
    initCalendar(toCalendarEvents(data.filter(d => d.status === 'Approved')), 500);
    renderBookings(data, new Set(mine.data.map(b => b.id)));
  } catch (e) {
    console.error(e);
    document.getElementById('booking-tbody').innerHTML =
      emptyRow(5, t('Bookings could not be loaded. Refresh the page to try again.'), true);
    initCalendar([], 500);
  }
}

/* ─── PHOTO ─── */
function previewPhoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!/^image\/(png|jpeg)$/.test(file.type)) {
    showMsg(t('Choose a PNG or JPG photo.'));
    clearPhoto();
    return;
  }
  if (file.size > MAX_PHOTO_BYTES) {
    showMsg(t('That photo is larger than 5 MB. Choose a smaller one.'));
    clearPhoto();
    return;
  }
  const preview = document.getElementById('upload-preview');
  preview.src = URL.createObjectURL(file);
  preview.classList.remove('hidden');
  document.getElementById('upload-placeholder').classList.add('hidden');
  document.getElementById('btn-clear-photo').classList.remove('hidden');
}

function clearPhoto() {
  document.getElementById('f-photo').value = '';
  document.getElementById('upload-preview').src = '';
  document.getElementById('upload-preview').classList.add('hidden');
  document.getElementById('upload-placeholder').classList.remove('hidden');
  document.getElementById('btn-clear-photo').classList.add('hidden');
}

async function uploadPhoto(file) {
  const ext  = file.type === 'image/png' ? 'png' : 'jpg';
  const path = `${me.id}/${Date.now()}.${ext}`;   // ต้องอยู่ในโฟลเดอร์ของตัวเอง (storage policy)
  const { error } = await sb.storage.from('mass-photos').upload(path, file, { contentType: file.type });
  if (error) throw error;
  return sb.storage.from('mass-photos').getPublicUrl(path).data.publicUrl;
}

/* ─── SUBMIT ─── */
async function submitBooking(e) {
  e.preventDefault();

  const timeVal = document.getElementById('f-time').value;
  if (!timeVal) return showMsg(t('Choose the date and time of the Mass.'));
  const scheduled = new Date(timeVal);   // datetime-local = เวลาเครื่องผู้ใช้
  if (isNaN(scheduled)) return showMsg(t('That date and time is not valid.'));

  const int = id => Math.max(0, parseInt(document.getElementById(id).value, 10) || 0);
  const photoFile = document.getElementById('f-photo').files[0];

  toggleLoader(true);
  try {
    const photoUrl = photoFile ? await uploadPhoto(photoFile) : null;

    // ผู้จอง (title / roblox / rank) ฐานข้อมูลใส่ให้จาก profile เอง
    const { data, error } = await sb.from('bookings').insert({
      scheduled_time: scheduled.toISOString(),
      mass_type:      document.getElementById('f-mass').value,
      organization:   document.getElementById('f-org').value.trim(),
      notes:          document.getElementById('f-notes').value.trim(),
      cross_bearer:   int('f-cross'),
      mc_count:       int('f-mc'),
      thurifer_count: int('f-thur'),
      candle_bearers: int('f-cand'),
      altar_boys:     int('f-altar'),
      deacons:        int('f-deac'),
      photo_url:      photoUrl
    }).select('id').single();
    if (error) throw error;

    showMsg(t('Booking request sent. Your booking number is {id}. Track it on your dashboard.', { id: data.id }), 'success');
    document.getElementById('bookingForm').reset();
    clearPhoto();
    loadData();
  } catch (err) {
    console.error('[Submit Error]', err);
    showMsg(t('The booking was not sent') + ': ' + (err.message || err));
  } finally {
    toggleLoader(false);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  me = await requireAuth();
  if (!me) return;
  fillUserNav(me);
  enableCancelButtons(loadData);
  loadData();
});
