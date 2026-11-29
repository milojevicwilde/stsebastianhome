// Every image on a page (and the project slider) can be looked at closely.
//
// Desktop (mouse or trackpad): the image stays where it is; when the cursor
// crosses it, an enlarged view (220%) appears inside its own frame and
// follows the cursor. It is drawn as a background with hard pixel edges
// (image-rendering: pixelated) and no transforms, so it is never blurred.
//
// Touch screens: tap an image and it opens enlarged across the screen; move
// around in it with your finger, tap again to close — as on Milojević + Wilde.
(function () {
  'use strict';
  var root = document.documentElement;
  var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var ZOOM = 220;   // percent
  var lang = function () { return root.classList.contains('lang-sr') ? 'sr' : 'en'; };

  function currentSrc (frame) {
    var slider = frame.closest('[data-slider]');
    if (slider) {
      var imgs = window.SLIDER_IMAGES || [];
      return imgs[+(slider.getAttribute('data-index') || 0)] || imgs[0];
    }
    var img = frame.querySelector('img');
    return img && img.getAttribute('src');
  }

  // ---------------- desktop: zoom inside the frame ----------------
  function hoverZoom (frame) {
    var layer = document.createElement('span');
    layer.className = 'zoom-layer';
    layer.style.backgroundSize = ZOOM + '% ' + ZOOM + '%';
    frame.appendChild(layer);
    function move (e) {
      var r = frame.getBoundingClientRect();
      var x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      var y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      layer.style.backgroundPosition = (x * 100).toFixed(2) + '% ' + (y * 100).toFixed(2) + '%';
    }
    frame.addEventListener('mouseenter', function (e) {
      layer.style.backgroundImage = 'url("' + currentSrc(frame) + '")';
      move(e); layer.classList.add('is-on');
    });
    frame.addEventListener('mousemove', move);
    frame.addEventListener('mouseleave', function () { layer.classList.remove('is-on'); });
    var slider = frame.closest('[data-slider]');
    if (slider && window.MutationObserver) {
      new MutationObserver(function () { layer.style.backgroundImage = 'url("' + currentSrc(frame) + '")'; })
        .observe(slider, { attributes: true, attributeFilter: ['data-index'] });
    }
  }

  // ---------------- touch: enlarge, pan, tap to close ----------------
  var lb = null;
  function openLightbox (frame, tapX, tapY) {
    var src = currentSrc(frame);
    if (!src || lb) return;
    var probe = new Image();
    probe.onload = function () {
      var vw = window.innerWidth, vh = window.innerHeight;
      var iw = probe.naturalWidth, ih = probe.naturalHeight;
      // larger than the screen in both directions, so there is room to move around
      var s = Math.max(vw / iw, vh / ih) * 1.7;
      var w = Math.round(iw * s), h = Math.round(ih * s);
      lb = document.createElement('div');
      lb.className = 'lb';
      lb.innerHTML = '<div class="lb-scroll"><img class="lb-img" alt=""></div>' +
        '<span class="lb-hint">' + (lang() === 'sr' ? 'Додирните за затварање' : 'Tap to close') + '</span>';
      var img = lb.querySelector('.lb-img'), sc = lb.querySelector('.lb-scroll');
      img.src = src; img.style.width = w + 'px'; img.style.height = h + 'px';
      document.body.appendChild(lb);
      root.classList.add('lb-open');
      // start at the spot that was tapped
      var r = frame.getBoundingClientRect();
      var fx = r.width ? (tapX - r.left) / r.width : .5, fy = r.height ? (tapY - r.top) / r.height : .5;
      sc.scrollLeft = Math.max(0, fx * w - vw / 2);
      sc.scrollTop = Math.max(0, fy * h - vh / 2);
      requestAnimationFrame(function () { lb.classList.add('is-open'); });
      var sx = 0, sy = 0, moved = false;
      sc.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; moved = false; }, { passive: true });
      sc.addEventListener('touchmove', function (e) {
        if (Math.abs(e.touches[0].clientX - sx) + Math.abs(e.touches[0].clientY - sy) > 10) moved = true;
      }, { passive: true });
      sc.addEventListener('touchend', function () { if (!moved) closeLightbox(); });
      sc.addEventListener('click', function () { if (!('ontouchstart' in window)) closeLightbox(); });
    };
    probe.src = src;
  }
  function closeLightbox () {
    if (!lb) return;
    var el = lb; lb = null;
    el.classList.remove('is-open');
    root.classList.remove('lb-open');
    setTimeout(function () { el.remove(); }, 320);
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLightbox(); });

  function setup () {
    var frames = document.querySelectorAll('main .frame, main .slider-frame');
    if (fine) root.classList.add('can-zoom');
    Array.prototype.forEach.call(frames, function (frame) {
      if (fine) { hoverZoom(frame); return; }
      var t0 = null;
      frame.addEventListener('touchstart', function (e) { t0 = [e.touches[0].clientX, e.touches[0].clientY, Date.now()]; }, { passive: true });
      frame.addEventListener('touchend', function (e) {
        if (!t0) return;
        var t = e.changedTouches[0], dx = t.clientX - t0[0], dy = t.clientY - t0[1];
        // a tap, not a swipe (the slider is swiped sideways, the page scrolled)
        if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && Date.now() - t0[2] < 500) openLightbox(frame, t.clientX, t.clientY);
        t0 = null;
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
