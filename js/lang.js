// English / Serbian.
// The site opens in English. The small flag switches language: every text
// cross-fades in place (nothing moves), and the flag becomes the other one.
// The choice is kept while browsing the site (this visit only), so moving to
// another page stays in the same language; a new visit opens in English again.
// <html> gets its language class before the page is drawn (inline script in
// each page's <head>), so a page never flashes the wrong language.
(function () {
  var root = document.documentElement;
  var KEY = 'ssh-lang';

  function set (lang, store) {
    root.classList.toggle('lang-sr', lang === 'sr');
    root.classList.toggle('lang-en', lang !== 'sr');
    root.setAttribute('lang', lang === 'sr' ? 'sr-Cyrl' : 'en');
    var t = root.getAttribute('data-title-' + lang);
    if (t) document.title = t;
    var btns = document.querySelectorAll('.lang-btn');
    for (var b = 0; b < btns.length; b++) btns[b].setAttribute('aria-label', lang === 'sr' ? 'English' : 'Српски');
    var all = document.querySelectorAll('[data-l]');
    for (var i = 0; i < all.length; i++) {
      all[i].setAttribute('aria-hidden', all[i].getAttribute('data-l') === lang ? 'false' : 'true');
    }
    if (store) { try { sessionStorage.setItem(KEY, lang); } catch (e) {} }
    document.dispatchEvent(new CustomEvent('ssh:lang', { detail: lang }));
  }

  document.addEventListener('DOMContentLoaded', function () {
    set(root.classList.contains('lang-sr') ? 'sr' : 'en', false);
    document.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.lang-btn') : null;
      if (!btn) return;
      set(root.classList.contains('lang-sr') ? 'en' : 'sr', true);
    });
  });
})();
