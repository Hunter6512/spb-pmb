/* register-mass.html — จองมิสซา */
let me = null;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

function showMsg(text, type = 'error') {
  const el = document.getElementById('msg');
  el.innerText = text;
  el.className = `show ${type}`;
}

function renderBookings(data) {
  const tbody = document.getElementById('booking-tbody');
  if (!data.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="table-loading">No bookings yet.</td></tr>';
    return;
  }
  tbody.innerHTML = data.map(item => `
    <tr>
      <td><span class="id-badge">${esc(item.id)}</span></td>
      <td style="font-size:0.76rem;">${esc(fmtDateTime(item.scheduled_time))}</td>
      <td style="font-size:0.76rem;">${esc(item.mass_type || '—')}</td>
      <td style="font-size:0.76rem;">${esc(item.celebrant || '—')}</td>
      <td><span class="badge-status ${STATUS_BADGE[item.status] || 'badge-pending'}">${esc(item.status)}</span></td>
    </tr>`).join('');
}

async function loadData() {
  try {
    const data = await fetchPublicBookings();
    initCalendar(toCalendarEvents(data.filter(d => d.status === 'Approved')), 500);
    renderBookings(data);
  } catch (e) {
    console.error(e);
    document.getElementById('booking-tbody').innerHTML =
      '<tr><td colspan="5" class="table-loading" style="color:#dc3545;">Failed to load data.</td></tr>';
    initCalendar([], 500);
  }
}

/* ─── PHOTO ─── */
function previewPhoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!/^image\/(png|jpeg)$/.test(file.type)) {
    alert('Photo must be PNG or JPG.');
    clearPhoto();
    return;
  }
  if (file.size > MAX_PHOTO_BYTES) {
    alert('Photo must be under 5MB.');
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
  if (!timeVal) return showMsg('Please select a Date & Time.');
  const scheduled = new Date(timeVal);   // datetime-local = เวลาเครื่องผู้ใช้
  if (isNaN(scheduled)) return showMsg('Invalid Date & Time.');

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

    showMsg('Booking confirmed! Your booking ID is: ' + data.id, 'success');
    document.getElementById('bookingForm').reset();
    clearPhoto();
    loadData();
  } catch (err) {
    console.error('[Submit Error]', err);
    showMsg('Failed to save booking: ' + (err.message || 'Please try again.'));
  } finally {
    toggleLoader(false);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  me = await requireAuth();
  if (!me) return;
  fillUserNav(me);
  loadData();
});
