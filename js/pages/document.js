/* document.html?id=BK-... — เอกสารการจอง 1 รายการ พิมพ์หรือบันทึกเป็น PDF ผ่านหน้าต่างพิมพ์ของ browser
   ใครเปิดใบไหนได้คุมด้วย RLS ของ bookings: เจ้าของการจอง หรือแอดมิน */
const DOC_TEXT = {
  'Pending':   ['Mass booking request',      'This request is waiting for the administrators. It is not a confirmation.'],
  'On Review': ['Mass booking request',      'The administrators are reviewing this request. It is not a confirmation.'],
  'Approved':  ['Mass booking confirmation', 'The administrators have approved this booking.'],
  'Rejected':  ['Mass booking declined',     'The administrators have declined this request.'],
  'Cancelled': ['Mass booking cancelled',    'This booking was cancelled. The Mass will not take place.']
};

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

/** วันเวลาแบบเต็มพร้อมเขตเวลา — เอกสารอาจถูกส่งต่อให้คนที่อยู่คนละเขตเวลา */
function fmtDocDateTime(iso) {
  const d = new Date(iso);
  if (!iso || isNaN(d)) return '—';
  const date = d.toLocaleDateString(DATE_LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const time = d.toLocaleTimeString(DATE_LOCALE, { hour: '2-digit', minute: '2-digit', timeZoneName: 'shortOffset' });
  return `${date}, ${time}`;
}

function renderFacts(id, rows) {
  document.getElementById(id).innerHTML = rows
    .map(([label, value]) => `<div><dt>${esc(t(label))}</dt><dd>${esc(value)}</dd></div>`).join('');
}

/** แสดงหัวข้อเฉพาะเมื่อมีข้อความ */
function renderOptionalText(sectionId, textId, text) {
  document.getElementById(sectionId).hidden = !text;
  setText(textId, text || '');
}

/** รูปต้องโหลดเสร็จก่อนเปิดให้พิมพ์ ไม่อย่างนั้น PDF จะได้ช่องว่าง */
async function renderPhoto(url) {
  // photo_url เป็นค่าที่ผู้ใช้ส่งมา — แสดงเฉพาะรูปจาก storage ของเรา
  if (!url || !url.startsWith(SUPABASE_URL + '/storage/v1/object/public/mass-photos/')) return;
  const img = document.getElementById('doc-photo');
  img.src = url;
  try {
    await img.decode();
    document.getElementById('doc-photo-section').hidden = false;
  } catch (e) {
    console.error(e);
    setNotice('doc-msg', t('The photo could not be loaded, so it is not in this document.'), 'info');
  }
}

async function renderDocument(b) {
  const [title, summary] = (DOC_TEXT[b.status] || DOC_TEXT['Pending']).map(s => t(s));
  document.title = `${title} ${b.id}`;   // browser ใช้เป็นชื่อไฟล์ PDF

  setText('doc-id', b.id);
  setText('doc-created', fmtDate(b.created_at));
  setText('doc-title', title);
  setText('doc-summary', summary);
  document.getElementById('doc-status').innerHTML = statusTag(b.status);

  renderFacts('doc-mass', [
    ['Form of the Mass', t(b.mass_type || '—')],
    ['Date and time',    fmtDocDateTime(b.scheduled_time)],
    ['Celebrant',        celebrantName(b) || '—'],
    ['Organization',     b.organization || '—']
  ]);

  const ministers = [
    ['Cross bearers', b.cross_bearer], ['Masters of ceremonies', b.mc_count], ['Thurifers', b.thurifer_count],
    ['Candle bearers', b.candle_bearers], ['Altar servers', b.altar_boys], ['Deacons', b.deacons],
    ['Concelebrants', b.concelebrants]
  ].filter(([, n]) => n > 0);
  renderFacts('doc-ministers', ministers.length ? ministers : [['Ministers', t('None requested')]]);

  renderOptionalText('doc-notes-section', 'doc-notes', b.notes);
  renderOptionalText('doc-admin-section', 'doc-admin-note', b.admin_note);
  setText('doc-issued', fmtDocDateTime(new Date().toISOString()));

  setNotice('doc-msg', '');
  document.getElementById('sheet').hidden = false;
  await renderPhoto(b.photo_url);
  await document.fonts.ready;
  document.getElementById('doc-print').disabled = false;
}

document.addEventListener('DOMContentLoaded', async () => {
  const me = await requireAuth();
  if (!me) return;
  fillUserNav(me);
  document.getElementById('doc-print').addEventListener('click', () => window.print());

  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) {
    setNotice('doc-msg', t('No booking was chosen. Open a document from the list on your dashboard.'));
    return;
  }
  try {
    const { data, error } = await sb.from('bookings').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    if (!data) {
      setNotice('doc-msg', t('Booking {id} was not found, or it belongs to someone else.', { id }));
      return;
    }
    if (data.user_id !== me.id) {   // แอดมินเปิดใบของคนอื่น
      const back = document.getElementById('doc-back');
      back.href = 'admin.html';
      back.textContent = t('Back to administration');
    }
    await renderDocument(data);
  } catch (e) {
    console.error(e);
    setNotice('doc-msg', t('Bookings could not be loaded. Refresh the page to try again.'));
  }
});
