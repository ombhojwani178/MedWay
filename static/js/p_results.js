/**
 * MedWay – p_results.js
 * Animates prediction confidence bars on page load.
 * Reads target width from data-width attribute (avoids Jinja inside style=).
 */
document.addEventListener('DOMContentLoaded', () => {
  const fills = document.querySelectorAll('.pred-conf-fill');
  fills.forEach(el => {
    const target = el.getAttribute('data-width') + '%';
    el.style.width = '0%';
    el.style.transition = 'none';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.transition = 'width 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.width = target;
      });
    });
  });
});