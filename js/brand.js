// The line under the name: one size for both languages, so switching
// language doesn't make it jump. The size is the largest at which each
// language's line still fits within the width of its own lettering above.
(function () {
  function fit () {
    var blocks = document.querySelectorAll('.brand-l'), size = Infinity, subs = [];
    for (var i = 0; i < blocks.length; i++) {
      var img = blocks[i].querySelector('img'), sub = blocks[i].querySelector('.sub');
      if (!img || !sub) continue;
      var target = img.getBoundingClientRect().width;
      if (!target) continue;
      sub.style.fontSize = '20px';
      var w = sub.scrollWidth;
      if (w) { size = Math.min(size, 20 * target / w); subs.push(sub); }
    }
    if (isFinite(size)) subs.forEach(function (s) { s.style.fontSize = size.toFixed(2) + 'px'; });
  }
  function run () {
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    var imgs = document.querySelectorAll('.brand img');
    for (var i = 0; i < imgs.length; i++) if (!imgs[i].complete) imgs[i].addEventListener('load', fit);
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(fit, 60); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
