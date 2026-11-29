// Second screen of the homepage: a pixelated three-dimensional object that
// turns as you move around. A simple massing of the project — the building,
// the library tower, the circular gumno and the nine blocks — drawn at very
// low resolution and scaled up with hard edges, so it reads as pixels.
// Mouse: it follows the pointer. Touch: drag to turn. When left alone it
// turns slowly by itself. A placeholder for the interactive model to come.
(function () {
  'use strict';
  var cv = document.querySelector('canvas.model');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  var RW = 120, RH = 90;                  // render resolution: big pixels
  cv.width = RW; cv.height = RH;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- geometry: boxes and a frustum, as lists of faces ----
  var faces = [];
  function quad (pts, color, two) { faces.push({ p: pts, c: color, two: !!two }); }
  function box (x0, x1, y0, y1, z0, z1, color) {
    var v = [[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
    [[0,1,2,3],[5,4,7,6],[4,0,3,7],[1,5,6,2],[3,2,6,7],[4,5,1,0]].forEach(function (f) {
      quad(f.map(function (i) { return v[i]; }), color);
    });
  }
  function frustum (b, t, y0, y1, color) {
    var v = [[-b,y0,-b],[b,y0,-b],[b,y0,b],[-b,y0,b],[-t,y1,-t],[t,y1,-t],[t,y1,t],[-t,y1,t]];
    [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]].forEach(function (f) {
      quad(f.map(function (i) { return v[i]; }), color);
    });
  }
  var WOOD = [74, 52, 36], ROOF = [150, 146, 136], STONE = [214, 208, 196], DARK = [40, 34, 30], GRASS = [92, 128, 76];
  var ground = [[-4.2,0,-2.2],[4.2,0,-2.2],[4.2,0,6.4],[-4.2,0,6.4]];
  box(-2.1, 2.1, 0, .9, -1.1, 1.1, WOOD);          // the building
  box(-2.3, 2.3, .9, .98, -1.3, 1.3, ROOF);        // its low roof
  frustum(.75, .45, .98, 2.05, ROOF);              // library tower
  box(-.46, .46, 2.05, 2.25, -.46, .46, DARK);     // lantern
  var GZ = 3.6;                                    // the gumno, in the park
  for (var k = 0; k < 14; k++) {                   // circular low wall, with an opening
    if (k === 10) continue;
    var a0 = k / 14 * Math.PI * 2, a1 = (k + .8) / 14 * Math.PI * 2, R = 1.05, r = .8;
    var p = function (a, rr, y) { return [Math.cos(a) * rr, y, GZ + Math.sin(a) * rr]; };
    quad([p(a0, R, .25), p(a1, R, .25), p(a1, r, .25), p(a0, r, .25)], STONE);           // top
    quad([p(a0, R, 0), p(a1, R, 0), p(a1, R, .25), p(a0, R, .25)], STONE, true);         // outer face
  }
  for (var b = 0; b < 9; b++) {                    // the nine blocks
    var a = -Math.PI * .1 + b / 9 * Math.PI * 1.2 + Math.PI * .45, rr2 = 2.35;
    var cx = Math.cos(a) * rr2, cz = GZ + Math.sin(a) * rr2, s = .22 + (b % 3) * .06, hh = .3 + (b % 4) * .14;
    box(cx - s, cx + s, 0, hh, cz - s, cz + s, STONE);
  }

  // ---- camera ----
  var yaw = .7, pitch = .42, tYaw = .7, tPitch = .42, auto = 0, lastInput = 0;
  var LIGHT = norm([-.5, .9, -.35]);
  function norm (v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function view (pt) {
    var x = pt[0], y = pt[1] - .8, z = pt[2] - 1.6;
    var cy = Math.cos(yaw), sy = Math.sin(yaw);
    var x1 = x * cy - z * sy, z1 = x * sy + z * cy;
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    var y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    return [x1, y2, z2 + 11];
  }
  function project (v) { var f = RH * 1.45 / v[2]; return [RW / 2 + v[0] * f, RH * .55 - v[1] * f]; }
  function shade (c, pts) {
    var a = pts[0], b = pts[1], d = pts[3] || pts[2];
    var u = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], w = [d[0]-a[0], d[1]-a[1], d[2]-a[2]];
    var n = norm([u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]]);
    var k = .58 + .5 * Math.abs(n[0]*LIGHT[0] + n[1]*LIGHT[1] + n[2]*LIGHT[2]);
    return 'rgb(' + Math.round(c[0]*k) + ',' + Math.round(c[1]*k) + ',' + Math.round(c[2]*k) + ')';
  }

  function draw () {
    ctx.clearRect(0, 0, RW, RH);
    // ground
    var g = ground.map(function (p) { return project(view(p)); });
    ctx.fillStyle = 'rgb(' + GRASS.join(',') + ')';
    ctx.beginPath(); g.forEach(function (q, i) { i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.fill();
    // faces, far to near
    var list = [];
    faces.forEach(function (f) {
      var vs = f.p.map(view);
      var ps = vs.map(project);
      var area = 0;
      for (var i = 0; i < ps.length; i++) { var j = (i + 1) % ps.length; area += ps[i][0] * ps[j][1] - ps[j][0] * ps[i][1]; }
      if (!f.two && area > 0) return;                 // facing away
      var depth = vs.reduce(function (s, v) { return s + v[2]; }, 0) / vs.length;
      list.push({ ps: ps, d: depth, col: shade(f.c, vs) });
    });
    list.sort(function (a, b) { return b.d - a.d; });
    list.forEach(function (f) {
      ctx.fillStyle = f.col;
      ctx.beginPath(); f.ps.forEach(function (q, i) { i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.closePath(); ctx.fill();
    });
  }

  // ---- input ----
  var page2 = function () { return document.documentElement.classList.contains('on-p2') || !document.querySelector('[data-pages]'); };
  window.addEventListener('mousemove', function (e) {
    if (!page2()) return;
    tYaw = .7 + (e.clientX / window.innerWidth - .5) * 2.2;
    tPitch = .42 + (e.clientY / window.innerHeight - .5) * .6;
    lastInput = performance.now(); auto = 0;
  });
  var drag = null;
  cv.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; drag = [e.clientX, e.clientY, tYaw, tPitch]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) {
    if (!drag) return;
    tYaw = drag[2] + (e.clientX - drag[0]) * .012;
    tPitch = Math.max(.15, Math.min(1.05, drag[3] + (e.clientY - drag[1]) * .006));
    lastInput = performance.now(); auto = 0;
  });
  cv.addEventListener('pointerup', function () { drag = null; });
  cv.addEventListener('pointercancel', function () { drag = null; });

  // ---- run (only animates while the second screen is shown) ----
  var running = false;
  function loop (now) {
    if (!page2() || document.hidden) { running = false; return; }
    if (!reduce && now - lastInput > 2500) { auto += .0035; }
    yaw += (tYaw + auto - yaw) * .08;
    pitch += (tPitch - pitch) * .08;
    draw();
    requestAnimationFrame(loop);
  }
  function start () { if (!running) { running = true; requestAnimationFrame(loop); } }
  draw();
  document.addEventListener('ssh:page', function (e) { if (e.detail === 1) start(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
  if (page2()) start();
})();
