// One pixel size for every placeholder image, the project slider and the
// homepage film, so nothing on screen is coarser or finer than anything else.
// Each picture is drawn onto a small canvas — one canvas pixel per grid
// pixel — and shown at exactly SSH_P screen pixels per grid pixel, with hard
// edges (image-rendering: pixelated). The frame clips the last part-pixel.
(function () {
  'use strict';
  function pixelSize () { return Math.max(7, Math.min(12, Math.round(window.innerWidth / 120))); }
  window.SSH_P = pixelSize();

  // draw an image, cover-fitted, onto a cols × rows canvas
  function paint (canvas, img, cols, rows) {
    canvas.width = cols; canvas.height = rows;
    var c = canvas.getContext('2d');
    var iw = img.naturalWidth, ih = img.naturalHeight, s = Math.max(cols / iw, rows / ih);
    var sw = cols / s, sh = rows / s;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, cols, rows);
  }
  window.SSH_PAINT = paint;

  function ready (img, f) { if (img.complete && img.naturalWidth) f(); else img.addEventListener('load', f, { once: true }); }

  // ---------- placeholders in the page ----------
  var frames = [];
  function drawFrame (fr) {
    var img = fr.querySelector('img'), cv = fr.querySelector('canvas');
    if (!img) return;
    if (!cv) { cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); fr.appendChild(cv); }
    ready(img, function () {
      var P = window.SSH_P, w = fr.clientWidth, h = fr.clientHeight;
      if (!w || !h) return;
      var cols = Math.ceil(w / P), rows = Math.ceil(h / P);
      paint(cv, img, cols, rows);
      cv.style.width = cols * P + 'px'; cv.style.height = rows * P + 'px';
      fr.classList.add('is-px');
      fr._px = null;                       // the zoom asks for a fresh copy
    });
  }
  function drawAll () { window.SSH_P = pixelSize(); frames.forEach(drawFrame); }

  // ---------- the project slider ----------
  // Its slides are pixelated once, at the size of the slider, before the
  // slider and the enlarged view (Milojević + Wilde) start.
  function slider () {
    var src = window.SLIDER_SOURCES, root = document.querySelector('[data-slider]');
    if (!src || !root) return;
    var AR = parseFloat(root.getAttribute('data-ar')) || 1.5;
    var size = Math.floor(root.getBoundingClientRect().width), P = window.SSH_P;
    var n = Math.ceil(size / P), m = Math.ceil(Math.round(size / AR) / P);
    var out = new Array(src.length), left = src.length;
    src.forEach(function (u, i) {
      var im = new Image();
      im.onload = function () {
        var cv = document.createElement('canvas');
        paint(cv, im, n, m);
        out[i] = cv.toDataURL('image/png');
        if (--left === 0) {
          window.SLIDER_IMAGES = out;
          (window.SLIDER_SCRIPTS || []).reduce(function (p, s) {
            return p.then(function () { return new Promise(function (res) {
              var el = document.createElement('script'); el.src = s; el.onload = res; el.onerror = res; document.body.appendChild(el);
            }); });
          }, Promise.resolve());
        }
      };
      im.src = u;
    });
  }

  function start () {
    frames = Array.prototype.slice.call(document.querySelectorAll('.pix .frame'));
    drawAll();
    slider();
    var t, lastW = window.innerWidth;
    window.addEventListener('resize', function () {
      if (window.innerWidth === lastW) return;          // phones fire resize when the toolbar hides
      lastW = window.innerWidth;
      clearTimeout(t); t = setTimeout(drawAll, 120);
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawAll);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
