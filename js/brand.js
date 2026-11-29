// The subtitle under the name is one line, sized so it runs exactly as wide
// as the lettering above it (English and Serbian each fitted to their own
// name). Re-fits when fonts load and when the window changes size.
(function () {
  function fit () {
    var blocks = document.querySelectorAll('.brand-l');
    for (var i = 0; i < blocks.length; i++) {
      var img = blocks[i].querySelector('img'), sub = blocks[i].querySelector('.sub');
      if (!img || !sub) continue;
      var target = img.getBoundingClientRect().width;
      if (!target) continue;
      sub.style.fontSize = '20px';
      var w = sub.scrollWidth;
      if (w) sub.style.fontSize = (20 * target / w).toFixed(2) + 'px';
    }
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
