// Homepage.
// 1. A vertical moving picture, its left edge on the centre line: a bright,
//    pixelated landscape in constant motion — clouds drifting across the sky,
//    trees swaying, a field rippling in the wind — standing in for a video.
// 2. Two screens below the fixed header: the first with the picture, the
//    words and EXPLORE; the second with the cube. EXPLORE, scrolling, swiping
//    or the arrow keys slide a whole screen at a time.
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the screens start below the header, whatever its height
  var header = document.querySelector('.site-header');
  function measure () { if (header) root.style.setProperty('--hh', header.offsetHeight + 'px'); }
  measure();
  window.addEventListener('resize', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  // ---------------- moving picture ----------------
  var vid = document.querySelector('.hero-video');
  var cv = vid && vid.querySelector('canvas');
  if (cv) {
    // about one picture pixel per 11 screen pixels, whatever the box's shape
    var W, H, img, ctx = cv.getContext('2d');
    function size () {
      var r = vid.getBoundingClientRect();
      var w = Math.max(12, Math.round(r.width / 11)), h = Math.max(18, Math.round(w * r.height / Math.max(1, r.width)));
      if (w === W && h === H) return;
      W = w; H = h; cv.width = W; cv.height = H; img = ctx.createImageData(W, H);
    }
    size();
    window.addEventListener('resize', function () { size(); frame(lastT); });
    var lastT = 0;

    // smooth value noise
    var P = new Uint8Array(512);
    (function () { var p = [], i; for (i = 0; i < 256; i++) p[i] = i; for (i = 255; i > 0; i--) { var j = (i * 7919 + 13) % (i + 1), t = p[i]; p[i] = p[j]; p[j] = t; } for (i = 0; i < 512; i++) P[i] = p[i & 255]; })();
    function h (x, y) { return P[(P[x & 255] + y) & 511] / 255; }
    function sm (t) { return t * t * (3 - 2 * t); }
    function noise (x, y) {
      var xi = Math.floor(x), yi = Math.floor(y), xf = sm(x - xi), yf = sm(y - yi);
      var a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
      return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
    }
    function fbm (x, y) { return noise(x, y) * .55 + noise(x * 2.1, y * 2.1) * .3 + noise(x * 4.3, y * 4.3) * .15; }
    function mix (a, b, k) { k = k < 0 ? 0 : k > 1 ? 1 : k; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }

    var SKY_T = [150, 204, 246], SKY_B = [226, 242, 253], CLOUD = [255, 255, 255];
    var LEAF_D = [104, 162, 86], LEAF_L = [182, 218, 126], FIELD_D = [224, 190, 118], FIELD_L = [250, 232, 170];
    // a fixed grain per pixel, so each one keeps its own character
    var GR = []; for (var g = 0; g < 4096; g++) GR[g] = ((g * 2654435761) >>> 0) % 1000 / 1000 - .5;

    function frame (t) {
      lastT = t;
      for (var y = 0; y < H; y++) {
        var v = y / (H - 1);
        for (var x = 0; x < W; x++) {
          var c;
          // tree line: an uneven horizon that sways
          var hz = .44 + .08 * (fbm(x * .14 + 3, 1.7) - .5) + .015 * Math.sin(t * 1.7 + x * .6);
          var fz = .68 + .035 * Math.sin(x * .3 + .6 + t * .4);
          // clouds race across the sky; their shadows sweep over the land
          var cl = fbm(x * .11 - t * .9, y * .16 + t * .08);
          if (v < hz) {
            c = mix(SKY_T, SKY_B, Math.pow(v / hz, 1.4));
            c = mix(c, CLOUD, (cl - .47) * 4.2);
          } else if (v < fz) {
            var lf = fbm(x * .27 + Math.sin(t * 2.2 + y * .3) * .5, y * .27 + t * .4);   // leaves in the wind
            c = mix(LEAF_D, LEAF_L, lf * 1.35 - .15);
          } else {
            var w = Math.sin(x * .42 - t * 4.2 + Math.sin(y * .7 + t * 1.3) * 1.6) * .5 + .5;   // field rippling
            c = mix(FIELD_D, FIELD_L, w * .85 + fbm(x * .4, y * .5 - t * .6) * .3);
          }
          if (v >= hz) {
            var sh = fbm(x * .11 - t * .9 + 2.3, y * .16 + t * .08 + 1.1);
            var k = sh > .55 ? .84 : 1;
            c = [c[0] * k, c[1] * k, c[2] * (k + (1 - k) * .4)];
          }
          // stepped colours: every pixel a clear, flat block
          var gr = GR[(y * W + x) & 4095] * 10, i = (y * W + x) * 4;
          img.data[i] = Math.round((c[0] + gr) / 10) * 10; img.data[i + 1] = Math.round((c[1] + gr) / 10) * 10; img.data[i + 2] = Math.round((c[2] + gr) / 10) * 10; img.data[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    }
    frame(0);
    setTimeout(function () { vid.classList.add('is-on'); }, 250);
    if (!reduce) {
      var t0 = performance.now(), last = 0;
      (function loop (now) {
        if (now - last > 66 && !document.hidden && !root.classList.contains('on-p2')) { last = now; frame((now - t0) / 1000); }   // ~15 frames a second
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
    if (instant && pages) pages.style.transition = 'none';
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
    if (a) { e.preventDefault(); if (window.SSH_MENU) window.SSH_MENU.close(); setTimeout(function () { go(1); }, 200); }
  });

  var lastWheel = 0, sum = 0;
  window.addEventListener('wheel', function (e) {
    if (root.classList.contains('menu-open')) return;
    e.preventDefault();
    var now = performance.now();
    if (now < busyUntil) { busyUntil = Math.max(busyUntil, Math.min(now + 160, busyUntil + 1200)); lastWheel = now; return; }
    if (now - lastWheel > 200) sum = 0;
    lastWheel = now;
    sum += e.deltaY;
    if (sum > 40) { sum = 0; go(1); } else if (sum < -40) { sum = 0; go(0); }
  }, { passive: false });

  var ty = null;
  window.addEventListener('touchstart', function (e) { ty = e.target.closest('.model') ? null : e.touches[0].clientY; }, { passive: true });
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
