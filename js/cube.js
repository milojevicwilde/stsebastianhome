// Second screen of the homepage: a pixelated cube.
// Click and drag (or drag with a finger) to turn it in any direction; let go
// and it carries on with a little momentum. Until it is touched it turns
// slowly on its own. Drawn at low resolution and scaled up with hard edges,
// so it reads as pixels. A placeholder for an interactive model to come.
(function () {
  'use strict';
  var cv = document.querySelector('canvas.model');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  // one cube pixel = the same pixel size as the images (js/pixel.js)
  var N = 56, wrap = cv.parentNode;
  function fit () {
    var P = window.SSH_P || 12;
    wrap.style.width = ''; 
    var w = wrap.getBoundingClientRect().width || 560;
    N = Math.max(24, Math.floor(w / P));
    wrap.style.width = N * P + 'px';
    cv.width = N; cv.height = N;
    img = ctx.createImageData(N, N); buf = img.data;
  }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var V = [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
  var F = [ // faces, with a colour each
    { i: [0,1,2,3], c: [176,58,42] },     // front: red
    { i: [5,4,7,6], c: [236,230,218] },   // back
    { i: [4,0,3,7], c: [222,214,200] },   // left
    { i: [1,5,6,2], c: [70,88,112] },     // right: slate
    { i: [3,2,6,7], c: [52,48,44] },      // bottom
    { i: [4,5,1,0], c: [250,247,240] }    // top: lightest
  ];

  // rotation as a 3×3 matrix, turned by small rotations about the screen axes
  var M = [[1,0,0],[0,1,0],[0,0,1]];
  function mul (A, B) {
    var R = [[0,0,0],[0,0,0],[0,0,0]];
    for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) R[r][c] = A[r][0]*B[0][c] + A[r][1]*B[1][c] + A[r][2]*B[2][c];
    return R;
  }
  function rotX (a) { var c = Math.cos(a), s = Math.sin(a); return [[1,0,0],[0,c,-s],[0,s,c]]; }
  function rotY (a) { var c = Math.cos(a), s = Math.sin(a); return [[c,0,s],[0,1,0],[-s,0,c]]; }
  // Rotations are applied about the screen's own axes, like a trackball: the
  // face under the finger or cursor always moves the way it is dragged.
  // (x to the right, y downward, z away from the viewer)
  function turnScreen (ax, ay) { M = mul(rotX(ax), mul(rotY(ay), M)); }
  // the idle turn goes round the cube's own vertical axis, keeping its tilt
  function spinOwn (a) { M = mul(M, rotY(a)); }
  M = mul(rotX(.5), rotY(.7));                     // a three-quarter view from above

  // drawn pixel by pixel (no canvas anti-aliasing), so every edge is a
  // clean step of whole pixels
  var LIGHT = [-.45, -.6, -.66], CAM = 5.2;
  var img, buf;
  fit();
  window.addEventListener('resize', function () { fit(); draw(); });
  function view (v) {
    return [M[0][0]*v[0] + M[0][1]*v[1] + M[0][2]*v[2], M[1][0]*v[0] + M[1][1]*v[1] + M[1][2]*v[2], M[2][0]*v[0] + M[2][1]*v[1] + M[2][2]*v[2]];
  }
  function draw () {
    var P = V.map(function (v) {
      var q = view(v), f = N * .9 / (q[2] + CAM);
      return [N / 2 + q[0] * f, N / 2 + q[1] * f, q[2]];
    });
    var list = [];
    F.forEach(function (face) {
      // face centre in view space = its outward normal (cube at the origin)
      var a = face.i.map(function (k) { return V[k]; });
      var n = view([(a[0][0]+a[2][0])/2, (a[0][1]+a[2][1])/2, (a[0][2]+a[2][2])/2]);
      if (1 + CAM * n[2] >= 0) return;            // facing away from the eye
      var k2 = .66 + .42 * Math.max(0, n[0]*LIGHT[0] + n[1]*LIGHT[1] + n[2]*LIGHT[2]);
      var p = face.i.map(function (k) { return P[k]; });
      // make the outline counter-clockwise on screen for the inside test
      var area = 0;
      for (var k = 0; k < 4; k++) { var j = (k + 1) % 4; area += p[k][0] * p[j][1] - p[j][0] * p[k][1]; }
      if (area < 0) p = p.slice().reverse();
      list.push({ p: p, z: n[2], col: face.c.map(function (v) { return Math.min(255, Math.round(v * k2)); }) });
    });
    list.sort(function (a, b) { return b.z - a.z; });
    buf.fill(0);
    list.forEach(function (f) {
      var p = f.p, x0 = N, x1 = 0, y0 = N, y1 = 0;
      p.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(N - 1, Math.ceil(x1)); y1 = Math.min(N - 1, Math.ceil(y1));
      for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
        var px = x + .5, py = y + .5, inside = true;
        for (var k = 0; k < 4 && inside; k++) {
          var A = p[k], B = p[(k + 1) % 4];
          if ((B[0] - A[0]) * (py - A[1]) - (B[1] - A[1]) * (px - A[0]) < 0) inside = false;
        }
        if (inside) { var i = (y * N + x) * 4; buf[i] = f.col[0]; buf[i + 1] = f.col[1]; buf[i + 2] = f.col[2]; buf[i + 3] = 255; }
      }
    });
    ctx.putImageData(img, 0, 0);
  }

  // ---- drag to turn, with momentum ----
  var drag = null, vel = [0, 0], touched = false;
  cv.addEventListener('pointerdown', function (e) {
    drag = [e.clientX, e.clientY, performance.now()]; vel = [0, 0]; touched = true;
    cv.setPointerCapture(e.pointerId); cv.classList.add('is-dragging');
  });
  cv.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var k = 3.2 / cv.getBoundingClientRect().width;  // radians per pixel
    var dx = e.clientX - drag[0], dy = e.clientY - drag[1], now = performance.now(), dt = Math.max(1, now - drag[2]);
    // drag right: the front face moves right; drag down: it moves down
    turnScreen(dy * k, -dx * k);
    vel = [dy * k / dt, -dx * k / dt];
    drag = [e.clientX, e.clientY, now];
  });
  function release () {
    if (!drag) return;
    if (performance.now() - drag[2] > 90) vel = [0, 0];   // let go after holding still: no momentum
    drag = null; cv.classList.remove('is-dragging');
  }
  cv.addEventListener('pointerup', release);
  cv.addEventListener('pointercancel', release);

  // ---- run (only while the second screen is shown) ----
  var running = false, prev = 0;
  var onP2 = function () { return document.documentElement.classList.contains('on-p2'); };
  function loop (now) {
    if (!onP2() || document.hidden) { running = false; return; }
    var dt = prev ? Math.min(50, now - prev) : 16; prev = now;
    if (!drag) {
      if (Math.abs(vel[0]) + Math.abs(vel[1]) > .00002) {
        turnScreen(vel[0] * dt, vel[1] * dt);
        vel[0] *= Math.pow(.95, dt / 16); vel[1] *= Math.pow(.95, dt / 16);
      } else if (!touched && !reduce) {
        spinOwn(.00028 * dt);                       // a slow turn until it is touched
      }
    }
    draw();
    requestAnimationFrame(loop);
  }
  function start () { if (!running) { running = true; prev = 0; requestAnimationFrame(loop); } }
  draw();
  document.addEventListener('ssh:page', function (e) { if (e.detail === 1) start(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden && onP2()) start(); });
  if (onP2()) start();
})();
