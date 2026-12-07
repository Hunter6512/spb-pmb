/* register.html */

function showMsg(text, isSuccess = false) {
  const el = document.getElementById('msg');
  el.innerText = text;
  el.classList.toggle('success', isSuccess);
}
function setFormDisabled(disabled) {
  const btn = document.getElementById('registerBtn');
  btn.disabled = disabled;
  btn.textContent = disabled ? 'CREATING...' : 'CREATE ACCOUNT';
}

function checkStrength(pwd) {
  let strength = 0;
  if (pwd.length >= 6)  strength = 1;
  if (pwd.length >= 10) strength = 2;
  if (/[A-Z]/.test(pwd) && /[0-9]/.test(pwd) && pwd.length >= 6) strength = 3;

  const levels = [
    { width: '0%',   label: 'Too Short', color: 'rgba(220,53,69,0.6)' },
    { width: '33%',  label: 'Weak',      color: 'rgba(255,193,7,0.6)' },
    { width: '66%',  label: 'Good',      color: 'rgba(66,165,245,0.6)' },
    { width: '100%', label: 'Strong',    color: 'rgba(76,175,80,0.6)' }
  ];
  const level = levels[strength];
  const fill  = document.getElementById('strength-fill');
  fill.style.width = level.width;
  fill.style.backgroundColor = level.color;
  document.getElementById('strength-text').textContent = level.label;
}

function togglePw(id) {
  const inp = document.getElementById(id);
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

async function register(e) {
  e.preventDefault();

  const u       = document.getElementById('u').value.trim();
  const p       = document.getElementById('p').value;
  const pc      = document.getElementById('pc').value;
  const discord = document.getElementById('discord').value.trim();
  const agree   = document.getElementById('agree').checked;

  if (!u || !p || !pc)          return showMsg('Please fill in all required fields.');
  if (!USERNAME_RE.test(u))     return showMsg('Username must be 3–32 characters: letters, numbers, . _ -');
  if (p.length < 6)             return showMsg('Password must be at least 6 characters.');
  if (p !== pc)                 return showMsg('Passwords do not match.');
  if (!agree)                   return showMsg('Please agree to the Terms of Service.');

  showMsg('');
  toggleLoader(true);
  setFormDisabled(true);

  try {
    const { data: available, error: rpcErr } = await sb.rpc('username_available', { p_username: u });
    if (rpcErr) throw rpcErr;
    if (!available) return showMsg('Username already exists. Please try another.');

    const { error } = await sb.auth.signUp({
      email: usernameToEmail(u),
      password: p,
      options: { data: { username: u, discord: discord } }
    });
    if (error) {
      return showMsg(/registered|exists/i.test(error.message)
        ? 'Username already exists. Please try another.'
        : error.message);
    }

    // บัญชียังรออนุมัติ — ไม่ต้องค้าง session ไว้
    await sb.auth.signOut();

    document.getElementById('registerForm').classList.add('hidden');
    document.getElementById('successState').classList.add('show');
  } catch (err) {
    console.error('[Register Error]', err);
    showMsg('Connection failed. Please try again.');
  } finally {
    toggleLoader(false);
    setFormDisabled(false);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('register-bg').style.backgroundImage = "url('assets/login-bg.jpg')";
});
