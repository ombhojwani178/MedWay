// MedWay – Admin Dashboard JS

document.addEventListener('DOMContentLoaded', () => {

  const EMAIL_RE        = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
  const PHONE_RE        = /^\d{10}$/;
  const PHONE_REPEAT_RE = /^(\d)\1{9}$/;
  const PHONE_SEQ       = new Set(['0123456789','9876543210','1234567890']);

  // ── Show/Hide password toggles ────────────────────────────
  document.querySelectorAll('.pw-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById(btn.dataset.target);
      if (!inp) return;
      const show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      btn.textContent = show ? 'Hide' : 'Show';
      btn.classList.toggle('active', show);
    });
  });

  // ── Helpers ───────────────────────────────────────────────
  function setErr(id, msg) {
    const el = document.getElementById(id);
    if (el) el.textContent = msg;
  }
  function setTick(id, show) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = '✅';
    el.classList.toggle('show', show);
  }
  function markField(id, invalid) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle('is-invalid', invalid);
    el.classList.toggle('is-valid', !invalid && el.value.trim() !== '');
  }

  // ── Phone: digits only ────────────────────────────────────
  const docPhone = document.getElementById('doc_phone');
  docPhone?.addEventListener('input', () => {
    docPhone.value = docPhone.value.replace(/\D/g, '').slice(0, 10);
  });

  // ── Live email listeners ──────────────────────────────────
  function attachEmailLive(inputId, errId, tickId) {
    const el = document.getElementById(inputId);
    if (!el) return;
    el.addEventListener('blur', () => {
      const v = el.value.trim();
      const ok = v && EMAIL_RE.test(v);
      setErr(errId, ok ? '' : (v ? 'Enter a valid email address.' : 'Email is required.'));
      setTick(tickId, ok);
      markField(inputId, !ok);
    });
  }
  attachEmailLive('doc_email',       'err-doc-email', 'tick-doc-email');
  attachEmailLive('new_admin_email', 'err-adm-email', 'tick-adm-email');

  // ── Live phone validation ─────────────────────────────────
  docPhone?.addEventListener('blur', () => {
    const v = docPhone.value.trim();
    if (!PHONE_RE.test(v))       { setErr('err-doc-phone','Must be exactly 10 digits.');      setTick('tick-doc-phone',false); return; }
    if (PHONE_REPEAT_RE.test(v)) { setErr('err-doc-phone','Cannot be all identical digits.'); setTick('tick-doc-phone',false); return; }
    if (PHONE_SEQ.has(v))        { setErr('err-doc-phone','Cannot be a simple sequence.');    setTick('tick-doc-phone',false); return; }
    setErr('err-doc-phone',''); setTick('tick-doc-phone',true);
  });

  // ── Add Doctor form submit ────────────────────────────────
  document.getElementById('addDoctorForm')?.addEventListener('submit', e => {
    let valid = true;
    const name  = document.getElementById('doc_name').value.trim();
    const id    = document.getElementById('doc_id').value.trim();
    const dept  = document.getElementById('doc_dept').value;
    const email = document.getElementById('doc_email').value.trim();
    const phone = docPhone?.value.trim() || '';
    const pw    = document.getElementById('doc_password').value;

    if (!name)  { setErr('err-doc-name','Name is required.');     valid=false; } else setErr('err-doc-name','');
    if (!id)    { setErr('err-doc-id','Doctor ID is required.');  valid=false; } else setErr('err-doc-id','');
    if (!dept)  { valid=false; }
    if (!email || !EMAIL_RE.test(email)) { setErr('err-doc-email','Valid email required.'); setTick('tick-doc-email',false); valid=false; }
    if (!PHONE_RE.test(phone) || PHONE_REPEAT_RE.test(phone) || PHONE_SEQ.has(phone)) {
      setErr('err-doc-phone','Valid 10-digit phone required.'); setTick('tick-doc-phone',false); valid=false;
    }
    if (!pw || pw.length < 8) { setErr('err-doc-pw','Password must be at least 8 characters.'); valid=false; }
    else setErr('err-doc-pw','');

    if (!valid) {
      e.preventDefault();
      shakeBtn(e.target.querySelector('button[type="submit"]'));
    }
  });

  // ── Add Admin form submit ─────────────────────────────────
  document.getElementById('addAdminForm')?.addEventListener('submit', e => {
    let valid = true;
    const name  = document.getElementById('new_admin_name').value.trim();
    const id    = document.getElementById('new_admin_id').value.trim();
    const email = document.getElementById('new_admin_email').value.trim();
    const pw    = document.getElementById('new_admin_password').value;

    if (!name) { setErr('err-adm-name','Name is required.');    valid=false; } else setErr('err-adm-name','');
    if (!id)   { setErr('err-adm-id','Admin ID is required.'); valid=false; } else setErr('err-adm-id','');
    if (!email || !EMAIL_RE.test(email)) { setErr('err-adm-email','Valid email required.'); setTick('tick-adm-email',false); valid=false; }
    if (!pw || pw.length < 8) { setErr('err-adm-pw','Password must be at least 8 characters.'); valid=false; }
    else setErr('err-adm-pw','');

    if (!valid) {
      e.preventDefault();
      shakeBtn(e.target.querySelector('button[type="submit"]'));
    }
  });

  function shakeBtn(btn) {
    if (!btn) return;
    btn.classList.add('shake');
    setTimeout(() => btn.classList.remove('shake'), 500);
  }

});


// ── Delete Confirmation Modal (global) ───────────────────────
function confirmDelete(action, icon, title, message) {
  document.getElementById('modalIcon').textContent  = icon;
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalMsg').textContent   = message;
  document.getElementById('modalForm').action       = action;
  document.getElementById('modalOverlay').classList.add('show');
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('show');
}

// Close modal on overlay background click
document.getElementById('modalOverlay')?.addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});

// Close modal on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});