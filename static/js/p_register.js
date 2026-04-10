// MedWay – Patient Registration JS

document.addEventListener('DOMContentLoaded', () => {

  // ── Regex ─────────────────────────────────────────────────
  const EMAIL_RE        = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
  const PHONE_RE        = /^\d{10}$/;
  const PHONE_REPEAT_RE = /^(\d)\1{9}$/;
  const PHONE_SEQ       = new Set(['0123456789', '9876543210', '1234567890']);

  // ── Refs ──────────────────────────────────────────────────
  const F = {
    name:    document.getElementById('full_name'),
    email:   document.getElementById('email'),
    phone:   document.getElementById('phone'),
    dob:     document.getElementById('dob'),
    pw:      document.getElementById('password'),
    confirm: document.getElementById('confirm_password'),
  };
  const E = {
    name:    document.getElementById('err-name'),
    email:   document.getElementById('err-email'),
    phone:   document.getElementById('err-phone'),
    dob:     document.getElementById('err-dob'),
    pw:      document.getElementById('err-password'),
    confirm: document.getElementById('err-confirm'),
  };
  const tickEmail     = document.getElementById('tick-email');
  const tickPhone     = document.getElementById('tick-phone');
  const strengthFill  = document.getElementById('strengthFill');
  const strengthLabel = document.getElementById('strengthLabel');

  // ── Helpers ───────────────────────────────────────────────
  function err(key, msg) {
    if (E[key]) E[key].textContent = msg;
    if (F[key]) {
      F[key].classList.toggle('is-invalid', !!msg);
      F[key].classList.toggle('is-valid',   !msg && F[key].value.trim() !== '');
    }
  }
  function ok(key) { err(key, ''); }

  function tick(el, show) {
    if (!el) return;
    el.textContent = '✅';
    el.classList.toggle('show', show);
  }

  // ── Validators ────────────────────────────────────────────
  function valEmail() {
    const v = F.email.value.trim();
    if (!v)                  { err('email', 'Email is required.');           tick(tickEmail, false); return false; }
    if (!EMAIL_RE.test(v))   { err('email', 'Enter a valid email address.'); tick(tickEmail, false); return false; }
    ok('email'); tick(tickEmail, true); return true;
  }

  function valPhone() {
    const v = F.phone.value.trim();
    if (!v)                       { err('phone', 'Phone is required.');                          tick(tickPhone, false); return false; }
    if (!PHONE_RE.test(v))        { err('phone', 'Must be exactly 10 digits.');                  tick(tickPhone, false); return false; }
    if (PHONE_REPEAT_RE.test(v))  { err('phone', 'Cannot be all identical digits.');             tick(tickPhone, false); return false; }
    if (PHONE_SEQ.has(v))         { err('phone', 'Cannot be a simple sequential number.');       tick(tickPhone, false); return false; }
    ok('phone'); tick(tickPhone, true); return true;
  }

  function valPassword() {
    const v = F.pw.value;
    if (!v)          { err('pw', 'Password is required.');              return false; }
    if (v.length < 8){ err('pw', 'Must be at least 8 characters.');    return false; }
    ok('pw'); return true;
  }

  function valConfirm() {
    if (!F.confirm.value)              { err('confirm', 'Please confirm your password.'); return false; }
    if (F.pw.value !== F.confirm.value){ err('confirm', 'Passwords do not match.');       return false; }
    ok('confirm'); return true;
  }

  // ── Password strength ─────────────────────────────────────
  function updateStrength(pw) {
    let s = 0;
    if (pw.length >= 8)           s++;
    if (pw.length >= 12)          s++;
    if (/[A-Z]/.test(pw))         s++;
    if (/[0-9]/.test(pw))         s++;
    if (/[^A-Za-z0-9]/.test(pw))  s++;
    const lvls = [
      { w: 0,   c: '',        l: '' },
      { w: 20,  c: '#EF4444', l: 'Weak' },
      { w: 40,  c: '#F97316', l: 'Fair' },
      { w: 60,  c: '#FBBF24', l: 'Good' },
      { w: 80,  c: '#22C55E', l: 'Strong' },
      { w: 100, c: '#15803D', l: 'Very Strong' },
    ];
    const lvl = lvls[s] || lvls[0];
    strengthFill.style.width           = lvl.w + '%';
    strengthFill.style.backgroundColor = lvl.c;
    strengthLabel.textContent          = lvl.l;
    strengthLabel.style.color          = lvl.c;
  }

  // ── Show / Hide password toggles ──────────────────────────
  document.querySelectorAll('.pw-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.target);
      if (!input) return;
      const show        = input.type === 'password';
      input.type        = show ? 'text' : 'password';
      btn.textContent   = show ? 'Hide' : 'Show';
      btn.classList.toggle('active', show);
    });
  });

  // ── Phone: digits only ────────────────────────────────────
  F.phone.addEventListener('input', () => {
    F.phone.value = F.phone.value.replace(/\D/g, '').slice(0, 10);
    valPhone();
  });

  // ── Live validation ───────────────────────────────────────
  F.email.addEventListener('blur',  valEmail);
  F.email.addEventListener('input', () => { if (F.email.classList.contains('is-invalid')) valEmail(); });
  F.phone.addEventListener('blur',  valPhone);

  F.pw.addEventListener('input', () => {
    updateStrength(F.pw.value);
    if (F.pw.classList.contains('is-invalid')) valPassword();
    if (F.confirm.value) valConfirm();
  });
  F.pw.addEventListener('blur', valPassword);
  F.confirm.addEventListener('input', valConfirm);
  F.confirm.addEventListener('blur',  valConfirm);

  // ── Submit ────────────────────────────────────────────────
  const form      = document.getElementById('regForm');
  const submitBtn = document.getElementById('regSubmitBtn');

  form.addEventListener('submit', (e) => {
    let valid = true;

    if (!F.name.value.trim()) { err('name', 'Full name is required.'); valid = false; } else ok('name');
    if (!valEmail())   valid = false;
    if (!valPhone())   valid = false;
    if (!F.dob.value)  { err('dob', 'Date of birth is required.');     valid = false; } else ok('dob');
    if (!valPassword()) valid = false;
    if (!valConfirm())  valid = false;

    if (!valid) {
      e.preventDefault();
      submitBtn.classList.add('shake');
      setTimeout(() => submitBtn.classList.remove('shake'), 500);
      form.querySelector('.is-invalid')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    submitBtn.disabled    = true;
    submitBtn.textContent = 'Creating account…';
  });

});