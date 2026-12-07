/* register.html */

function showMsg(text) {
  setNotice('msg', text, 'error');
}
function setFormDisabled(disabled) {
  const btn = document.getElementById('registerBtn');
  btn.disabled = disabled;
  btn.textContent = disabled ? 'Sending…' : 'Send request';
}

function checkStrength(pwd) {
  let level = 0;
  if (pwd.length >= 6)  level = 1;
  if (pwd.length >= 10) level = 2;
  if (pwd.length >= 6 && /[A-Z]/.test(pwd) && /[0-9]/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) level = 3;

  const labels = [
    'At least 6 characters.',
    'Weak. A longer password is harder to guess.',
    'Good.',
    'Strong.'
  ];
  document.getElementById('strength-fill').dataset.level = pwd ? level : 0;
  document.getElementById('strength-text').textContent = pwd ? labels[level] : labels[0];
}

function togglePw(id, btn) {
  const inp = document.getElementById(id);
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  if (btn) btn.textContent = show ? 'Hide' : 'Show';
}

async function register(e) {
  e.preventDefault();

  const u       = document.getElementById('u').value.trim();
  const p       = document.getElementById('p').value;
  const pc      = document.getElementById('pc').value;
  const discord = document.getElementById('discord').value.trim();
  const agree   = document.getElementById('agree').checked;

  if (!u || !p || !pc)      return showMsg('Fill in your username and both password fields.');
  if (!USERNAME_RE.test(u)) return showMsg('Usernames are 3–32 characters: letters, numbers, dot, dash or underscore.');
  if (p.length < 6)         return showMsg('Use a password of at least 6 characters.');
  if (p !== pc)             return showMsg('The two passwords are different. Type them again.');
  if (!agree)               return showMsg('Tick the box to confirm you will follow the community rules.');

  showMsg('');
  toggleLoader(true);
  setFormDisabled(true);

  try {
    const { data: available, error: rpcErr } = await sb.rpc('username_available', { p_username: u });
    if (rpcErr) throw rpcErr;
    if (!available) return showMsg('That username is already taken. Choose another one.');

    const { error } = await sb.auth.signUp({
      email: usernameToEmail(u),
      password: p,
      options: { data: { username: u, discord: discord } }
    });
    if (error) {
      return showMsg(/registered|exists/i.test(error.message)
        ? 'That username is already taken. Choose another one.'
        : error.message);
    }

    // บัญชียังรออนุมัติ — ไม่ต้องค้าง session ไว้
    await sb.auth.signOut();

    document.getElementById('registerForm').hidden = true;
    document.getElementById('successState').hidden = false;
  } catch (err) {
    console.error('[Register Error]', err);
    showMsg('The server could not be reached. Check your connection and try again.');
  } finally {
    toggleLoader(false);
    setFormDisabled(false);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('u').focus();
});
