// Homepage.
// 1. A vertical "moving picture" whose left edge sits on the centre line: a
//    pixelated landscape whose pixels slowly shift and shimmer, standing in
//    for a video to come.
// 2. Two screens: the first with the tagline and EXPLORE, the second with the
//    interactive project. EXPLORE, scrolling, swiping or the arrow keys slide
//    smoothly from one to the other, a whole screen at a time.
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------- moving picture ----------------
  var vid = document.querySelector('.hero-video');
  var cv = vid && vid.querySelector('canvas');
  if (cv) {
    var W = 10, H = 15, ctx = cv.getContext('2d');
    cv.width = W; cv.height = H;
    var img = ctx.createImageData(W, H);
    function band (y, n) {
      // sky → foliage → earth, nudged by the noise so the bands drift
      var t = y / (H - 1) + n * .12;
      if (t < .38) return mix([214, 230, 240], [150, 192, 232], t / .38);
      if (t < .7)  return mix([88, 124, 72], [54, 86, 50], (t - .38) / .32);
      return mix([96, 104, 60], [168, 138, 94], (t - .7) / .3);
    }
    function mix (a, b, k) { k = Math.max(0, Math.min(1, k)); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
    function frame (t) {
      for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
        var n = Math.sin(x * .9 + t * .8) * .5 + Math.sin(y * .7 - t * .55) * .35 + Math.sin((x + y) * .45 + t * .3) * .4;
        var c = band(y, n);
        var f = 1 + .07 * Math.sin(x * 3.1 + y * 1.7 + t * 2.3);   // shimmer
        var i = (y * W + x) * 4;
        img.data[i] = c[0] * f; img.data[i + 1] = c[1] * f; img.data[i + 2] = c[2] * f; img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    }
    frame(0);
    setTimeout(function () { vid.classList.add('is-on'); }, 250);
    if (!reduce) {
      var t0 = performance.now(), last = 0;
      (function loop (now) {
        if (now - last > 110 && !document.hidden) { last = now; frame((now - t0) / 1000); }   // ~9 frames a second
        requestAnimationFrame(loop);
      })(t0);
    }
  }

  // ---------------- two screens ----------------
  var idx = 0, busyUntil = 0, DUR = 900;
  function go (i, instant) {
    i = i ? 1 : 0;
    if (i === idx && !instant) return;
    idx = i;
    var pages = document.querySelector('[data-pages]');
    if (instant && pages) { pages.style.transition = 'none'; }
    root.classList.toggle('on-p2', idx === 1);
    if (instant && pages) { void pages.offsetWidth; pages.style.transition = ''; }
    busyUntil = performance.now() + DUR + 150;
    try { history.replaceState(null, '', idx ? '#explore' : location.pathname + location.search); } catch (e) {}
    document.dispatchEvent(new CustomEvent('ssh:page', { detail: idx }));
  }
  window.SSH_GO = go;
  if (location.hash === '#explore') go(1, true);

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-go]');
    if (b) { go(+b.getAttribute('data-go')); return; }
    var a = e.target.closest('a[href$="#explore"]');
    if (a) {
      e.preventDefault();
      if (window.SSH_MENU) window.SSH_MENU.close();
      setTimeout(function () { go(1); }, 200);
    }
  });

  // wheel / trackpad: one gesture moves one screen; the momentum tail of a
  // swipe is ignored until it dies down
  var lastWheel = 0, sum = 0;
  window.addEventListener('wheel', function (e) {
    if (root.classList.contains('menu-open')) return;
    e.preventDefault();
    var now = performance.now();
    if (now < busyUntil) { busyUntil = Math.max(busyUntil, Math.min(now + 160, busyUntil + 1200)); lastWheel = now; return; }
    if (now - lastWheel > 200) sum = 0;
    lastWheel = now;
    sum += e.deltaY;
    if (sum > 40) { sum = 0; go(1); }
    else if (sum < -40) { sum = 0; go(0); }
  }, { passive: false });

  // touch swipes (not on the interactive model, which is turned by dragging)
  var ty = null;
  window.addEventListener('touchstart', function (e) {
    ty = e.target.closest('.model') ? null : e.touches[0].clientY;
  }, { passive: true });
  window.addEventListener('touchend', function (e) {
    if (ty === null) return;
    var dy = e.changedTouches[0].clientY - ty; ty = null;
    if (Math.abs(dy) > 50) go(dy < 0 ? 1 : 0);
  });
  window.addEventListener('touchmove', function (e) { if (!root.classList.contains('menu-open')) e.preventDefault(); }, { passive: false });

  document.addEventListener('keydown', function (e) {
    if (root.classList.contains('menu-open')) return;
    if (['ArrowDown', 'PageDown', ' '].indexOf(e.key) >= 0) { e.preventDefault(); go(1); }
    if (['ArrowUp', 'PageUp'].indexOf(e.key) >= 0) { e.preventDefault(); go(0); }
  });
})();
