// The first block of a page, as on Milojević + Wilde: image left, text and
// facts right, the facts resting on the bottom edge of the image. If the
// text would be taller than the image beside it, the block stacks (image
// above, text below) instead of letting the text run past the image.
(function () {
  'use strict';
  function check () {
    var mq = window.matchMedia && matchMedia('(max-width: 760px)').matches;
    document.querySelectorAll('.detail').forEach(function (d) {
      var media = d.firstElementChild, side = d.querySelector('.detail-side');
      if (!media || !side) return;
      d.classList.remove('is-long');
      if (mq) return;
      // natural height of the text column: label, title, text and the facts at their tightest
      var need = 0;
      Array.prototype.forEach.call(side.children, function (c) {
        if (c.classList.contains('facts')) {
          Array.prototype.forEach.call(c.children, function (f) { need += f.scrollHeight; });
        } else {
          var cs = getComputedStyle(c);
          need += c.getBoundingClientRect().height + (parseFloat(cs.marginBottom) || 0);
        }
      });
      var mediaH = media.getBoundingClientRect().height;
      var sideBottom = parseFloat(getComputedStyle(side).marginBottom) || 0;
      if (need > mediaH - sideBottom + 1) d.classList.add('is-long');
    });
  }
  var t;
  function soon () { clearTimeout(t); t = setTimeout(check, 60); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
  window.addEventListener('load', check);
  window.addEventListener('resize', soon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(check);
  document.addEventListener('ssh:lang', soon);
})();
