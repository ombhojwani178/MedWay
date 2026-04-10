/**
 * MedWay – d_dashboard.js
 * Doctor dashboard: reject modal + live queue auto-refresh.
 */

// ── Reject modal ──────────────────────────────────────────────
function openRejectModal(apptId, patientName) {
  document.getElementById('rejectApptId').value    = apptId;
  document.getElementById('rejectPatientName').textContent = patientName;
  document.getElementById('rejectNotes').value     = '';
  document.getElementById('rejectOverlay').style.display = 'flex';
}

function closeRejectModal(e) {
  if (e && e.target !== document.getElementById('rejectOverlay')) return;
  document.getElementById('rejectOverlay').style.display = 'none';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.getElementById('rejectOverlay').style.display = 'none';
  }
});

// ── Auto-refresh queue every 30 seconds ──────────────────────
// Only refreshes if page has been open for > 10s (avoids immediate reload)
let _loaded = Date.now();
setInterval(() => {
  if (Date.now() - _loaded > 10000) {
    window.location.reload();
  }
}, 30000);

// ── Flash message auto-dismiss ────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const alerts = document.querySelectorAll('.alert');
  alerts.forEach(el => {
    setTimeout(() => {
      el.style.transition = 'opacity 0.5s';
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 500);
    }, 4000);
  });
});
