// Homepage globe.
// A globe you can turn in any direction by dragging (mouse or finger), with
// a little momentum when let go. One red dot marks Jackson, California;
// clicking (or tapping) it shows the name, clicking again hides it.
// On arrival the globe fades in while turning gently to bring Jackson into
// view, in the same rhythm as the fades on the rest of the site.
//
// Drawn with d3-geo (js/vendor). Coastlines: Natural Earth (public domain),
// loaded from the jsDelivr CDN and cached by the browser; without them the
// globe still shows its grid and the dot.
(function () {
  'use strict';
  var wrap = document.querySelector('.globe-wrap');
  var d3 = window.d3;
  if (!wrap || !d3 || !d3.geoOrthographic) return;
  var canvas = wrap.querySelector('canvas');
  var label = wrap.querySelector('.globe-label');
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var JACKSON = [-120.7741, 38.3488];
  var HOME_VIEW = [-JACKSON[0] - 8, -JACKSON[1] + 10];   // Jackson a little left of and below centre
  var START_VIEW = [HOME_VIEW[0] + 70, HOME_VIEW[1] + 6];

  // colours (read from the page so the globe follows the site palette)
  var css = getComputedStyle(document.documentElement);
  var INK = (css.getPropertyValue('--globe-ink') || '14,20,36').trim();
  var RED = (css.getPropertyValue('--red') || '#9E3729').trim();

  var proj = d3.geoOrthographic().clipAngle(90).precision(0.3);
  var path = d3.geoPath(proj, ctx);
  var SPHERE = { type: 'Sphere' };
  var GRAT = d3.geoGraticule10();
  var land = null;

  var rot = START_VIEW.slice();    // [lambda, phi]
  var size = 0, DPR = 1;

  function layout () {
    var r = wrap.getBoundingClientRect();
    size = Math.round(Math.min(r.width, r.height));
    if (!size) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2.5);
    canvas.width = canvas.height = Math.round(size * DPR);
    canvas.style.width = canvas.style.height = size + 'px';
    proj.scale(size / 2 - 1).translate([size / 2, size / 2]);
    draw();
  }

  function visible (p) {
    return d3.geoDistance(p, [-rot[0], -rot[1]]) < Math.PI / 2 - 0.02;
  }

  function draw () {
    if (!size) return;
    proj.rotate([rot[0], rot[1]]);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, size, size);

    // sea: a soft light from the upper left
    var g = ctx.createRadialGradient(size * .36, size * .32, size * .05, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255,255,255,.30)');
    g.addColorStop(1, 'rgba(255,255,255,.10)');
    ctx.beginPath(); path(SPHERE); ctx.fillStyle = g; ctx.fill();

    ctx.beginPath(); path(GRAT);
    ctx.strokeStyle = 'rgba(' + INK + ',.13)'; ctx.lineWidth = .6; ctx.stroke();

    if (land) {
      ctx.beginPath(); path(land);
      ctx.fillStyle = 'rgba(' + INK + ',.16)'; ctx.fill();
      ctx.strokeStyle = 'rgba(' + INK + ',.42)'; ctx.lineWidth = .7; ctx.lineJoin = 'round'; ctx.stroke();
    }

    ctx.beginPath(); path(SPHERE);
    ctx.strokeStyle = 'rgba(' + INK + ',.45)'; ctx.lineWidth = .8; ctx.stroke();

    // Jackson
    var on = visible(JACKSON);
    if (on) {
      var q = proj(JACKSON), r = Math.max(3.5, size / 130);
      ctx.beginPath(); ctx.arc(q[0], q[1], r + 2.2, 0, 6.2832);
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
      ctx.beginPath(); ctx.arc(q[0], q[1], r, 0, 6.2832);
      ctx.fillStyle = RED; ctx.fill();
      if (label) {
        // name to the right of the dot, or to the left if it would leave the screen
        var lw = label.offsetWidth, left = wrap.getBoundingClientRect().left;
        var flip = left + q[0] + r + 9 + lw > window.innerWidth - 8;
        label.style.transform = flip
          ? 'translate(' + (q[0] - r - 9).toFixed(1) + 'px,' + q[1].toFixed(1) + 'px) translate(-100%,-50%)'
          : 'translate(' + (q[0] + r + 9).toFixed(1) + 'px,' + q[1].toFixed(1) + 'px) translateY(-50%)';
      }
    }
    if (label) label.classList.toggle('is-hidden', !on);
  }

  // ---- intro: fade in while turning into place -------------------------------
  function intro () {
    wrap.classList.add('is-on');
    if (reduce) { rot = HOME_VIEW.slice(); draw(); return; }
    var t0 = null, D = 2200, from = rot.slice();
    function step (ts) {
      if (dragging) return;                       // the visitor took over
      if (t0 === null) t0 = ts;
      var p = Math.min(1, (ts - t0) / D);
      var e = 1 - Math.pow(1 - p, 3);
      rot = [from[0] + (HOME_VIEW[0] - from[0]) * e, from[1] + (HOME_VIEW[1] - from[1]) * e];
      draw();
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // ---- turning: drag with momentum --------------------------------------------
  var dragging = false, moved = 0, last = null, vel = [0, 0], spin = null;
  function k () { return 180 / (Math.PI * (size / 2)) * 1.05; }   // degrees per pixel at the centre

  canvas.addEventListener('pointerdown', function (e) {
    dragging = true; moved = 0; last = [e.clientX, e.clientY, performance.now()]; vel = [0, 0];
    if (spin) cancelAnimationFrame(spin);
    canvas.setPointerCapture(e.pointerId);
    wrap.classList.add('is-dragging');
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var now = performance.now(), dx = e.clientX - last[0], dy = e.clientY - last[1], dt = Math.max(1, now - last[2]);
    moved += Math.abs(dx) + Math.abs(dy);
    rot[0] += dx * k();
    rot[1] = Math.max(-80, Math.min(80, rot[1] - dy * k()));
    vel = [dx * k() / dt, -dy * k() / dt];
    last = [e.clientX, e.clientY, now];
    draw();
  });
  function release (e) {
    if (!dragging) return;
    dragging = false;
    wrap.classList.remove('is-dragging');
    if (moved < 6) { tap(e); return; }
    if (reduce || performance.now() - last[2] > 80) return;   // let go after holding still: no momentum
    var prev = performance.now();
    (function glide (ts) {
      var dt = ts - prev; prev = ts;
      vel[0] *= Math.pow(.94, dt / 16); vel[1] *= Math.pow(.94, dt / 16);
      if (Math.abs(vel[0]) + Math.abs(vel[1]) < .002) return;
      rot[0] += vel[0] * dt;
      rot[1] = Math.max(-80, Math.min(80, rot[1] + vel[1] * dt));
      draw();
      spin = requestAnimationFrame(glide);
    })(prev);
  }
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', function () { dragging = false; wrap.classList.remove('is-dragging'); });

  // ---- clicking the dot ---------------------------------------------------------
  function tap (e) {
    if (!visible(JACKSON) || !label) return;
    var r = canvas.getBoundingClientRect(), q = proj(JACKSON);
    var hit = Math.hypot(e.clientX - r.left - q[0], e.clientY - r.top - q[1]) < 18;
    if (hit) label.classList.toggle('is-shown');
  }
  // the pointer becomes a hand over the dot
  canvas.addEventListener('mousemove', function (e) {
    if (dragging) return;
    var r = canvas.getBoundingClientRect(), q = proj(JACKSON);
    var over = visible(JACKSON) && Math.hypot(e.clientX - r.left - q[0], e.clientY - r.top - q[1]) < 18;
    canvas.style.cursor = over ? 'pointer' : '';
  });

  // ---- coastlines -----------------------------------------------------------------
  function fromTopo (topo) {
    var tr = topo.transform;
    var arcs = topo.arcs.map(function (a) {
      var x = 0, y = 0;
      return a.map(function (pt) {
        if (!tr) return pt;
        x += pt[0]; y += pt[1];
        return [x * tr.scale[0] + tr.translate[0], y * tr.scale[1] + tr.translate[1]];
      });
    });
    function ring (ids) {
      var pts = [];
      ids.forEach(function (id) {
        var a = id < 0 ? arcs[~id].slice().reverse() : arcs[id];
        for (var j = pts.length ? 1 : 0; j < a.length; j++) pts.push(a[j]);
      });
      return pts;
    }
    var obj = topo.objects.land, geoms = obj.type === 'GeometryCollection' ? obj.geometries : [obj], polys = [];
    geoms.forEach(function (g) {
      if (g.type === 'Polygon') polys.push(g.arcs.map(ring));
      else if (g.type === 'MultiPolygon') g.arcs.forEach(function (p) { polys.push(p.map(ring)); });
    });
    return { type: 'MultiPolygon', coordinates: polys };
  }
  var URLS = ['https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json',
              'https://cdn.jsdelivr.net/npm/world-atlas@2/land-50m.json'];
  (function load (i) {
    if (i >= URLS.length || !window.fetch) return;
    fetch(URLS[i]).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (t) { land = fromTopo(t); draw(); })
      .catch(function () { load(i + 1); });
  })(0);

  // ---- run --------------------------------------------------------------------------
  layout();
  if (window.ResizeObserver) new ResizeObserver(layout).observe(wrap);
  else window.addEventListener('resize', layout);
  setTimeout(intro, 250);
})();
