/* account.html — change your own password */
let me = null;

function showMsg(text, type = 'error') {
  setNotice('pw-msg', text, type);
}
function setFormDisabled(disabled) {
  const btn = document.getElementById('pw-btn');
  btn.disabled = disabled;
  btn.textContent = disabled ? 'Changing…' : 'Change password';
}

async function changePassword(e) {
  e.preventDefault();
  const current = document.getElementById('pw-current').value;
  const next    = document.getElementById('pw-new').value;
  const confirm = document.getElementById('pw-confirm').value;

  if (!current || !next || !confirm) return showMsg('Fill in all three password fields.');
  if (next.length < 6)               return showMsg('Use a new password of at least 6 characters.');
  if (next !== confirm)              return showMsg('The two new passwords are different. Type them again.');
  if (next === current)              return showMsg('The new password is the same as the current one. Choose a different one.');

  showMsg('');
  toggleLoader(true);
  setFormDisabled(true);

  try {
    // ยืนยันรหัสเดิมก่อน: กันคนที่เจอเครื่องที่ล็อกอินค้างไว้มาเปลี่ยนรหัสเรา
    const { error: authErr } = await sb.auth.signInWithPassword({
      email: usernameToEmail(me.username),
      password: current
    });
    if (authErr) {
      return showMsg(authErr.status === 400 ? 'Your current password is not right.' : authErr.message);
    }

    const { error } = await sb.auth.updateUser({ password: next });
    if (error) return showMsg(error.message);

    document.getElementById('passwordForm').reset();
    checkStrength('');
    showMsg('Password changed. Use the new one next time you log in.', 'success');
  } catch (err) {
    console.error('[Password Error]', err);
    showMsg('The server could not be reached. Check your connection and try again.');
  } finally {
    toggleLoader(false);
    setFormDisabled(false);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  me = await requireAuth();
  if (!me) return;
  fillUserNav(me);
  document.getElementById('acc-username').textContent = me.username;
  document.getElementById('acc-username-field').value = me.username;
});
