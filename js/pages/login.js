/* login.html */
const STORAGE_KEY = 'stpeters_remember';

function showMsg(text) {
  document.getElementById('msg').innerText = text;
}
function setLoginDisabled(disabled) {
  const btn = document.getElementById('loginBtn');
  btn.disabled = disabled;
  btn.textContent = disabled ? 'LOGGING IN...' : 'LOGIN';
}

function togglePw() {
  const inp = document.getElementById('p');
  const btn = document.getElementById('toggle-pw-btn');
  const isHidden = inp.type === 'password';
  inp.type = isHidden ? 'text' : 'password';
  btn.textContent = isHidden ? '🙈' : '👁';
}

function goToDashboard(profile) {
  window.location.href = profile.role === 'admin' ? 'admin.html' : 'home.html';
}

async function login() {
  const u = document.getElementById('u').value.trim();
  const p = document.getElementById('p').value;
  if (!u || !p) { showMsg('Please enter your username and password.'); return; }
  if (!USERNAME_RE.test(u)) { showMsg('Invalid username or password.'); return; }

  showMsg('');
  toggleLoader(true);
  setLoginDisabled(true);

  try {
    const { error } = await sb.auth.signInWithPassword({ email: usernameToEmail(u), password: p });
    if (error) {
      showMsg(error.status === 400 ? 'Invalid username or password.' : error.message);
      return;
    }

    const profile = await getCurrentProfile();
    if (!profile || profile.status !== 'approved') {
      await sb.auth.signOut();
      showMsg(profile && profile.status === 'rejected'
        ? 'Your registration was not approved.'
        : 'Your account is pending admin approval.');
      return;
    }

    if (document.getElementById('rememberMe').checked) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ username: u }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    goToDashboard(profile);
  } catch (e) {
    console.error('[Login Error]', e);
    showMsg('Connection failed. Please try again.');
  } finally {
    toggleLoader(false);
    setLoginDisabled(false);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('login-bg').style.backgroundImage = "url('assets/login-bg.jpg')";

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && saved.username) {
      document.getElementById('u').value = saved.username;
      document.getElementById('rememberMe').checked = true;
      document.getElementById('p').focus();
    }
  } catch (_) {}

  ['u', 'p'].forEach(id => {
    document.getElementById(id).addEventListener('keydown', e => {
      if (e.key === 'Enter') login();
    });
  });

  // ล็อกอินค้างอยู่แล้ว → ไปหน้าหลักเลย
  try {
    const profile = await getCurrentProfile();
    if (profile && profile.status === 'approved') goToDashboard(profile);
  } catch (_) {}
});
