// MedWay – Doctor Login JS

document.addEventListener('DOMContentLoaded', () => {

  // ── Show / Hide Password ──────────────────────────────────
  const toggleBtn = document.getElementById('togglePw');
  const pwInput   = document.getElementById('password');

  if (toggleBtn && pwInput) {
    toggleBtn.addEventListener('click', () => {
      const show        = pwInput.type === 'password';
      pwInput.type      = show ? 'text' : 'password';
      toggleBtn.textContent = show ? 'Hide' : 'Show';
      toggleBtn.classList.toggle('active', show);
    });
  }

  // ── Submit ────────────────────────────────────────────────
  const form      = document.getElementById('docLoginForm');
  const submitBtn = document.getElementById('submitBtn');

  form?.addEventListener('submit', (e) => {
    const id = document.getElementById('doctor_id').value.trim();
    const pw = pwInput?.value.trim();

    if (!id || !pw) {
      e.preventDefault();
      showAlert('Please enter your Doctor ID and password.');
      submitBtn.classList.add('shake');
      setTimeout(() => submitBtn.classList.remove('shake'), 500);
      return;
    }

    submitBtn.disabled    = true;
    submitBtn.textContent = 'Signing in…';
  });

  // ── Inline alert ──────────────────────────────────────────
  function showAlert(msg) {
    document.querySelector('.alert-inline')?.remove();
    const div = document.createElement('div');
    div.className   = 'alert alert-error alert-inline';
    div.textContent = msg;
    document.querySelector('.auth-header')?.insertAdjacentElement('afterend', div);
    setTimeout(() => div.remove(), 4000);
  }

});