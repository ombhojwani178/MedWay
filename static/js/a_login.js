// MedWay – Admin Login JS
document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('togglePw');
  const pwInput   = document.getElementById('password');
  if (toggleBtn && pwInput) {
    toggleBtn.addEventListener('click', () => {
      const show = pwInput.type === 'password';
      pwInput.type = show ? 'text' : 'password';
      toggleBtn.textContent = show ? 'Hide' : 'Show';
      toggleBtn.classList.toggle('active', show);
    });
  }
  const form = document.getElementById('adminLoginForm');
  const btn  = document.getElementById('submitBtn');
  form?.addEventListener('submit', (e) => {
    const id = document.getElementById('admin_id').value.trim();
    const pw = pwInput?.value.trim();
    if (!id || !pw) {
      e.preventDefault();
      showAlert('Please enter your Admin ID and password.');
      btn.classList.add('shake');
      setTimeout(() => btn.classList.remove('shake'), 500);
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Signing in…';
  });
  function showAlert(msg) {
    document.querySelector('.alert-inline')?.remove();
    const d = document.createElement('div');
    d.className = 'alert alert-error alert-inline';
    d.textContent = msg;
    document.querySelector('.auth-header')?.insertAdjacentElement('afterend', d);
    setTimeout(() => d.remove(), 4000);
  }
});