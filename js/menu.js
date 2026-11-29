// Menu. Opening it washes a soft blur and fade down over the whole page from
// the top, and the items appear one after another, top to bottom (all in
// style.css). The flag and the X stay sharp above it. Closes with the X, the
// Escape key, or a click anywhere outside the items. Following a link fades
// to the next page as usual.
document.addEventListener('DOMContentLoaded', function () {
  var root = document.documentElement;
  var btn = document.querySelector('.menu-btn');
  var menu = document.querySelector('.menu');
  if (!btn || !menu) return;

  function open () {
    root.classList.add('menu-open');
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-label', btn.getAttribute('data-close') || 'Close menu');
  }
  function close () {
    root.classList.remove('menu-open');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', btn.getAttribute('data-open') || 'Open menu');
  }
  btn.addEventListener('click', function () {
    root.classList.contains('menu-open') ? close() : open();
  });
  menu.addEventListener('click', function (e) {
    if (!e.target.closest('a')) close();          // a click outside the items
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) close();
  });
  // the page underneath doesn't scroll while the menu is open
  function block (e) { if (root.classList.contains('menu-open')) e.preventDefault(); }
  menu.addEventListener('wheel', block, { passive: false });
  menu.addEventListener('touchmove', block, { passive: false });

  // back/forward cache: come back with the menu closed, without animation
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    root.classList.add('no-motion'); close();
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('no-motion'); }); });
  });
});
