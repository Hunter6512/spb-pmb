/* account.html — profile photo + change your own password */
let me = null;

function showMsg(text, type = 'error') {
  setNotice('pw-msg', text, type);
}

/* ─── Profile photo ─── */
const AVATAR_SIZE = 256;

function showAvatar(url) {
  document.getElementById('avatar-preview').src = url || AVATAR_FALLBACK;
  document.getElementById('avatar-remove').hidden = !url;
  const navImg = document.getElementById('p-img');
  if (navImg) navImg.src = url || AVATAR_FALLBACK;
}

/** ตัดเป็นสี่เหลี่ยมจัตุรัสตรงกลาง ย่อเหลือ 256px → JPEG (ไฟล์เล็ก, ไม่ติดข้อมูล EXIF/GPS) */
function squareJpeg(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const src = URL.createObjectURL(file);
    img.onload = () => {
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = AVATAR_SIZE;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);
      ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
      URL.revokeObjectURL(src);
      canvas.toBlob(b => b ? resolve(b) : reject(new Error('encode')), 'image/jpeg', 0.88);
    };
    img.onerror = () => { URL.revokeObjectURL(src); reject(new Error('decode')); };
    img.src = src;
  });
}

/** ลบรูปเก่าในโฟลเดอร์ตัวเอง (เว้นไฟล์ keep) */
async function cleanOldAvatars(keep) {
  const { data } = await sb.storage.from('avatars').list(me.id);
  const old = (data || []).map(f => me.id + '/' + f.name).filter(p => p !== keep);
  if (old.length) await sb.storage.from('avatars').remove(old);
}

async function uploadAvatar(input) {
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return setNotice('avatar-msg', t('Choose a PNG, JPG or WebP image.'));
  if (file.size > 10 * 1024 * 1024) return setNotice('avatar-msg', t('That image is over 10 MB. Choose a smaller one.'));

  setNotice('avatar-msg', '');
  document.getElementById('loader-text').textContent = t('Uploading your photo…');
  toggleLoader(true);
  try {
    let blob;
    try { blob = await squareJpeg(file); }
    catch (_) { return setNotice('avatar-msg', t('That file could not be read as an image. Try another one.')); }

    const path = me.id + '/' + Date.now() + '.jpg';
    const { error: upErr } = await sb.storage.from('avatars').upload(path, blob, { contentType: 'image/jpeg' });
    if (upErr) throw upErr;

    const { data: { publicUrl } } = sb.storage.from('avatars').getPublicUrl(path);
    const { error } = await sb.rpc('set_my_avatar', { p_url: publicUrl });
    if (error) throw error;

    me.avatar_url = publicUrl;
    showAvatar(publicUrl);
    setNotice('avatar-msg', t('Photo updated.'), 'success');
    cleanOldAvatars(path).catch(e => console.warn('[Avatar cleanup]', e));
  } catch (err) {
    console.error('[Avatar Error]', err);
    const notSetUp = /bucket not found|PGRST202|could not find the function/i.test((err && (err.message + ' ' + err.code)) || '');
    setNotice('avatar-msg', notSetUp
      ? t('Profile photos are not set up on the server yet. An administrator needs to run supabase/002_avatars.sql in Supabase.')
      : t('The photo could not be saved. Try again in a moment.'));
  } finally {
    toggleLoader(false);
  }
}

async function removeAvatar() {
  setNotice('avatar-msg', '');
  document.getElementById('loader-text').textContent = t('Removing your photo…');
  toggleLoader(true);
  try {
    const { error } = await sb.rpc('set_my_avatar', { p_url: null });
    if (error) throw error;
    me.avatar_url = null;
    showAvatar(null);
    setNotice('avatar-msg', t('Photo removed. The default picture is back.'), 'success');
    cleanOldAvatars(null).catch(e => console.warn('[Avatar cleanup]', e));
  } catch (err) {
    console.error('[Avatar Error]', err);
    setNotice('avatar-msg', t('The photo could not be removed. Try again in a moment.'));
  } finally {
    toggleLoader(false);
  }
}

/* ─── Password ─── */
function setFormDisabled(disabled) {
  const btn = document.getElementById('pw-btn');
  btn.disabled = disabled;
  btn.textContent = disabled ? t('Changing…') : t('Change password');
}

async function changePassword(e) {
  e.preventDefault();
  const current = document.getElementById('pw-current').value;
  const next    = document.getElementById('pw-new').value;
  const confirm = document.getElementById('pw-confirm').value;

  if (!current || !next || !confirm) return showMsg(t('Fill in all three password fields.'));
  if (next.length < 6)               return showMsg(t('Use a new password of at least 6 characters.'));
  if (next !== confirm)              return showMsg(t('The two new passwords are different. Type them again.'));
  if (next === current)              return showMsg(t('The new password is the same as the current one. Choose a different one.'));

  showMsg('');
  document.getElementById('loader-text').textContent = t('Changing your password…');
  toggleLoader(true);
  setFormDisabled(true);

  try {
    // ยืนยันรหัสเดิมก่อน: กันคนที่เจอเครื่องที่ล็อกอินค้างไว้มาเปลี่ยนรหัสเรา
    const { error: authErr } = await sb.auth.signInWithPassword({
      email: usernameToEmail(me.username),
      password: current
    });
    if (authErr) {
      return showMsg(authErr.status === 400 ? t('Your current password is not right.') : authErr.message);
    }

    const { error } = await sb.auth.updateUser({ password: next });
    if (error) return showMsg(error.message);

    if (me.must_change_password) {
      const { error: flagErr } = await sb.rpc('password_changed');
      if (flagErr) throw flagErr;
      window.location.href = 'home.html';
      return;
    }

    document.getElementById('passwordForm').reset();
    checkStrength('');
    showMsg(t('Password changed. Use the new one next time you log in.'), 'success');
  } catch (err) {
    console.error('[Password Error]', err);
    showMsg(t('The server could not be reached. Check your connection and try again.'));
  } finally {
    toggleLoader(false);
    setFormDisabled(false);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  me = await requireAuth({ allowTemporaryPassword: true });
  if (!me) return;
  fillUserNav(me);
  document.getElementById('acc-username').textContent = me.username;
  document.getElementById('acc-username-field').value = me.username;
  showAvatar(me.avatar_url);
  if (me.must_change_password) {
    setNotice('page-msg', t('An administrator reset your password. Choose a new one to continue; the current password is the temporary one you were given.'), 'info');
  }
});
