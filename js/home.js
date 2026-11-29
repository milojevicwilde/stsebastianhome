// Homepage.
// 1. A moving picture across the full width under the header: the project
//    renderings as a dark, shifting pixel film, changing scenes.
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
  if (window.ResizeObserver && header) new ResizeObserver(measure).observe(header);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  // ---------------- moving picture ----------------
  // The renderings of the project, reduced to a coarse pixel grid and
  // darkened, drifting and slowly zooming so the pixels keep shifting; every
  // few seconds the picture dissolves, pixel by pixel, into the next scene.
  var box = document.querySelector('.hero-video');
  var cv = box && box.querySelector('canvas');
  var SRC = window.VIDEO_SCENES || [];
  if (cv && SRC.length) {
    var ctx = cv.getContext('2d');
    var bufA = document.createElement('canvas'), bufB = document.createElement('canvas');
    var cA = bufA.getContext('2d', { willReadFrequently: true }), cB = bufB.getContext('2d', { willReadFrequently: true });
    var W = 0, H = 0, out = null, mask = null, grain = null;
    var scenes = [], loaded = 0;
    var SCENE = 7.5, FADE = 1.6;                 // seconds per scene, seconds of dissolve

    function size () {
      // the same pixel size as every placeholder image (js/pixel.js)
      var r = box.getBoundingClientRect(), P = window.SSH_P || 12;
      var w = Math.max(8, Math.ceil(r.width / P)), h = Math.max(8, Math.ceil(r.height / P));
      cv.style.width = w * P + 'px'; cv.style.height = h * P + 'px';
      if (w === W && h === H) return;
      W = w; H = h;
      cv.width = bufA.width = bufB.width = W; cv.height = bufA.height = bufB.height = H;
      out = ctx.createImageData(W, H);
      mask = new Float32Array(W * H); grain = new Float32Array(W * H);
      for (var i = 0; i < W * H; i++) { mask[i] = Math.random(); grain[i] = Math.random() - .5; }
    }
    // one scene at time t (0..1 through its life): a slow drift and zoom
    function drawScene (c, k, t) {
      var im = scenes[k % scenes.length]; if (!im) return;
      var iw = im.naturalWidth, ih = im.naturalHeight;
      var dir = k % 2 ? -1 : 1;
      var z = 1.12 + .22 * t;                                 // zoom in as it plays
      var sw = iw / z, sh = sw * H / W;
      if (sh > ih / 1.02) { sh = ih / 1.02; sw = sh * W / H; }
      var cx = iw / 2 + dir * (t - .5) * (iw - sw) * .9;      // drift sideways
      var cy = ih * (.5 + .08 * Math.sin(t * Math.PI + k));
      var sx = Math.max(0, Math.min(iw - sw, cx - sw / 2)), sy = Math.max(0, Math.min(ih - sh, cy - sh / 2));
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'medium';
      c.drawImage(im, sx, sy, sw, sh, 0, 0, W, H);
    }
    var t0 = 0, lastMaskScene = -1;
    function frame (now) {
      if (!t0) t0 = now;
      var T = (now - t0) / 1000, k = Math.floor(T / SCENE), local = (T % SCENE) / SCENE;
      var into = T % SCENE - (SCENE - FADE), p = into > 0 ? into / FADE : 0;
      drawScene(cA, k, local);
      var a = cA.getImageData(0, 0, W, H).data, b = null;
      if (p > 0) {
        if (lastMaskScene !== k) { for (var m = 0; m < mask.length; m++) mask[m] = Math.random(); lastMaskScene = k; }
        drawScene(cB, k + 1, (T % SCENE - (SCENE - FADE)) / SCENE);
        b = cB.getImageData(0, 0, W, H).data;
      }
      var d = out.data, flick = .03;
      for (var i = 0, n = W * H; i < n; i++) {
        var j = i * 4, src = (b && mask[i] < p) ? b : a;
        // darker, a little cooler, and a faint flicker of grain so it reads as film
        var g = grain[i] * 14 + (Math.random() < flick ? (Math.random() - .5) * 26 : 0);
        d[j]     = Math.round((src[j] * .44 + g) / 6) * 6;
        d[j + 1] = Math.round((src[j + 1] * .47 + g) / 6) * 6;
        d[j + 2] = Math.round((src[j + 2] * .54 + g) / 6) * 6;
        d[j + 3] = 255;
      }
      ctx.putImageData(out, 0, 0);
    }
    function start () {
      size();
      window.addEventListener('resize', size);
      var last = 0;
      (function loop (now) {
        if (!document.hidden && !root.classList.contains('on-p2') && now - last > 66) { last = now; frame(now); }   // ~15 frames a second
        if (!reduce) requestAnimationFrame(loop);
      })(performance.now());
      frame(performance.now());
      setTimeout(function () { cv.classList.add('is-on'); }, 120);
    }
    SRC.forEach(function (u, i) {
      var im = new Image();
      im.onload = function () { scenes[i] = im; if (++loaded === 1) { if (!scenes[0]) scenes[0] = im; start(); } };
      im.src = u;
    });
  }


  // ---------------- the two white lines start on exactly the same edge ----------------
  // Big bold letters and small regular ones carry different built-in side
  // spacing, so equal margins do not look equal. Measure where the ink of
  // each line's first letter starts, in the font actually used, and shift
  // the big line by the difference.
  function alignHero () {
    var t = document.querySelector('.tagline'), s = document.querySelector('.tag-sub');
    if (!t || !s) return;
    var lang = root.classList.contains('lang-sr') ? 'sr' : 'en';
    function inkLeft (el) {
      var span = el.querySelector('[data-l="' + lang + '"]') || el;
      var cs = getComputedStyle(el), c = document.createElement('canvas').getContext('2d');
      c.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var ch = (span.textContent || '').trim().charAt(0) || 'W';
      return -c.measureText(ch).actualBoundingBoxLeft;   // where the ink starts, from the text origin
    }
    t.style.marginLeft = '0px';
    t.style.marginLeft = (inkLeft(s) - inkLeft(t)).toFixed(2) + 'px';
  }
  alignHero();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(alignHero);
  window.addEventListener('resize', alignHero);
  document.addEventListener('ssh:lang', alignHero);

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
    if (b) { e.preventDefault(); if (window.SSH_MENU) window.SSH_MENU.close(); go(+b.getAttribute('data-go')); return; }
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
