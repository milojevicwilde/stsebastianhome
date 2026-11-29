// Project slider: hover zoom in place. The image stays in its frame; moving
// the pointer over it shows an enlarged view (180%) that follows the cursor.
// The enlarged view is drawn as a background with hard pixel edges
// (image-rendering: pixelated) — no transforms, so it is never blurred.
// Mouse and trackpad only; on touch the slider is simply swiped.
document.addEventListener('DOMContentLoaded', function () {
  var root = document.querySelector('[data-slider]');
  var frame = root && root.querySelector('.slider-frame');
  var imgs = window.SLIDER_IMAGES || [];
  if (!frame || !imgs.length) return;
  if (!window.matchMedia || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var ZOOM = 180;   // percent
  var layer = document.createElement('div');
  layer.className = 'zoom-layer';
  layer.style.backgroundSize = ZOOM + '% ' + ZOOM + '%';
  frame.appendChild(layer);

  function current () { return imgs[+(root.getAttribute('data-index') || 0)] || imgs[0]; }
  function setImage () { layer.style.backgroundImage = 'url("' + current() + '")'; }
  function move (e) {
    var r = frame.getBoundingClientRect();
    var x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    var y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
    layer.style.backgroundPosition = (x * 100).toFixed(2) + '% ' + (y * 100).toFixed(2) + '%';
  }
  frame.addEventListener('mouseenter', function (e) { setImage(); move(e); layer.classList.add('is-on'); });
  frame.addEventListener('mousemove', move);
  frame.addEventListener('mouseleave', function () { layer.classList.remove('is-on'); });
  // follow the slider when it moves to another image
  new MutationObserver(function () { setImage(); }).observe(root, { attributes: true, attributeFilter: ['data-index'] });
});
