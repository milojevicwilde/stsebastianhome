// INFORMATION menu. Opening washes a soft blur down over the page and the
// items appear one after another (style.css); the button reads CLOSE while
// open. Closes with the button, Escape, a click outside the items, or a link
// to a place on the same page.
document.addEventListener('DOMContentLoaded', function () {
  var root = document.documentElement;
  var btn = document.querySelector('.menu-btn');
  var menu = document.querySelector('.menu');
  if (!btn || !menu) return;
  function open () { root.classList.add('menu-open'); btn.setAttribute('aria-expanded', 'true'); }
  function close () { root.classList.remove('menu-open'); btn.setAttribute('aria-expanded', 'false'); }
  window.SSH_MENU = { close: close };
  btn.addEventListener('click', function () { root.classList.contains('menu-open') ? close() : open(); });
  menu.addEventListener('click', function (e) { if (!e.target.closest('a')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('menu-open')) close(); });
  function block (e) { if (root.classList.contains('menu-open')) e.preventDefault(); }
  menu.addEventListener('wheel', block, { passive: false });
  menu.addEventListener('touchmove', block, { passive: false });
  window.addEventListener('pageshow', function (e) { if (e.persisted) close(); });
});
