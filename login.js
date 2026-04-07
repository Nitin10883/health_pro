
// ── BUG FIX: Session & auth guard ──
// If user already has a valid session + data, skip login page entirely
document.addEventListener('DOMContentLoaded', () => {
  const existing = (() => { try { return JSON.parse(localStorage.getItem('hp_v4')); } catch(e) { return null; } })();
  const hasSession = sessionStorage.getItem('hp_auth') === '1';
  if (existing && existing.settings && existing.settings.onboarded && hasSession) {
    window.location.href = 'dashboard.html';
    return;
  }
});

const card = document.getElementById('loginCard');
document.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const sx = ((e.clientX - r.left) - r.width  / 2) / (r.width  / 2) * 25;
    const sy = ((e.clientY - r.top)  - r.height / 2) / (r.height / 2) * 25;
    card.style.boxShadow = `${sx}px ${sy}px 60px #bec3cf, ${-sx}px ${-sy}px 60px #ffffff`;
});

// ── Password toggle ──
const pwToggle = document.getElementById('passwordToggle');
const pwInput  = document.getElementById('password');
pwToggle.addEventListener('click', () => {
    pwInput.type = pwInput.type === 'password' ? 'text' : 'password';
    pwToggle.classList.toggle('show-password');
    animatePress(pwToggle);
});

// ── Soft press ──
function animatePress(el) {
    el.style.transform = 'scale(0.95)';
    setTimeout(() => el.style.transform = '', 150);
}

// ── Input soft press ──
['email', 'password'].forEach(id => {
    const inp = document.getElementById(id);
    inp.addEventListener('focus', () => inp.closest('.input-group').style.transform = 'scale(0.99)');
    inp.addEventListener('blur',  () => inp.closest('.input-group').style.transform = '');
});

// ── Validation ──
function showError(fieldId, errorId, msg) {
    document.getElementById(fieldId).closest('.form-group').classList.add('error');
    const err = document.getElementById(errorId);
    err.textContent = msg;
    err.classList.add('show');
    const inp = document.getElementById(fieldId);
    inp.style.animation = 'gentleShake 0.5s ease-in-out';
    setTimeout(() => inp.style.animation = '', 500);
}
function clearError(fieldId, errorId) {
    document.getElementById(fieldId).closest('.form-group').classList.remove('error');
    const err = document.getElementById(errorId);
    err.classList.remove('show');
    setTimeout(() => err.textContent = '', 300);
}

document.getElementById('email').addEventListener('input', () => clearError('email', 'emailError'));
document.getElementById('password').addEventListener('input', () => clearError('password', 'passwordError'));

// ── Submit ──
document.getElementById('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    let valid = true;
    const email = document.getElementById('email').value.trim();
    const pass  = document.getElementById('password').value;

    clearError('email', 'emailError');
    clearError('password', 'passwordError');

    if (!email) { showError('email', 'emailError', 'Email is required'); valid = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('email', 'emailError', 'Please enter a valid email'); valid = false; }

    if (!pass) { showError('password', 'passwordError', 'Password is required'); valid = false; }
    else if (pass.length < 6) { showError('password', 'passwordError', 'Password must be at least 6 characters'); valid = false; }

    if (!valid) return;

    const btn = document.querySelector('.login-btn');
    btn.classList.add('loading');
    btn.disabled = true;

    await new Promise(r => setTimeout(r, 1500));

    btn.classList.remove('loading');
    btn.disabled = false;

    // BUG FIX: Check if existing data is present for this "account"
    // In a no-backend app we can't verify credentials, but we can check if onboarded data exists
    const storedData = (() => { try { return JSON.parse(localStorage.getItem('hp_v4')); } catch(e) { return null; } })();

    // BUG FIX: Set session so dashboard won't ask for info again
    sessionStorage.setItem('hp_auth', '1');

    // If no data at all, or not onboarded — create a seed entry so onboarding runs once on dashboard
    // (Handles case where someone logs in without ever signing up)
    if (!storedData || !storedData.settings) {
      localStorage.setItem('hp_v4', JSON.stringify({
        settings: { name: '', onboarded: false },
        entries: []
      }));
    }

    // Hide form, show success
    document.getElementById('loginForm').style.opacity = '0';
    document.getElementById('loginForm').style.transform = 'scale(0.95)';
    setTimeout(() => {
        document.getElementById('loginForm').style.display = 'none';
        document.querySelector('.divider').style.display = 'none';
        document.querySelector('.social-login').style.display = 'none';
        document.querySelector('.signup-link').style.display = 'none';
        const s = document.getElementById('successMessage');
        s.style.display = 'block';
        requestAnimationFrame(() => s.classList.add('show'));
    }, 300);

    setTimeout(() => window.location.href = 'dashboard.html', 2200);
});

// ── Social buttons ──
document.querySelectorAll('.neu-social').forEach(btn => {
    btn.addEventListener('click', () => {
        animatePress(btn);
        btn.style.opacity = '0.7';
        btn.style.pointerEvents = 'none';
        setTimeout(() => {
            btn.style.opacity = '1';
            btn.style.pointerEvents = 'auto';
        }, 1500);
    });
});
