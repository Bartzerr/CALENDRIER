/* Jour 14 : Tir à la boule de neige sur des cibles (8 cibles avec 14 boules) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[14] = function (container, done) {
    var U = window.Utils;
    var TARGET = 8, AMMO = 14, DUR = 0.32;
    var W = Math.max(260, Math.min(container.clientWidth || 320, 380));
    var H = Math.round(W * 1.2);
    var ROWSY = [H * 0.16, H * 0.34, H * 0.52];
    var TR = 25;

    var sc = U.el('span', { text: '🎯 0 / ' + TARGET });
    var am = U.el('span', { text: '⚪ ' + AMMO });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [sc, am]));
    var cv = U.el('canvas', { 'class': 'catch-canvas', width: W, height: H });
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    container.appendChild(cv);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Touche où tu veux lancer : la boule arrive vite, vise un peu devant !' }));
    var ctx = cv.getContext('2d');

    var targets = [], shots = [], splats = [], score = 0, ammo = AMMO, over = false, raf = 0, last = 0, respawn = [];

    function addTarget() {
      var row = Math.floor(Math.random() * ROWSY.length);
      targets.push({ x: U.rand(TR, W - TR), y: ROWSY[row], v: (Math.random() < 0.5 ? -1 : 1) * U.rand(45, 80), r: TR });
    }
    for (var i = 0; i < 4; i++) addTarget();

    function shoot(cx, cy) {
      if (over || ammo <= 0) return;
      var rc = cv.getBoundingClientRect();
      var x = (cx - rc.left) * (W / rc.width), y = (cy - rc.top) * (H / rc.height);
      y = Math.min(y, H - 60);
      ammo--;
      am.textContent = '⚪ ' + ammo;
      shots.push({ sx: W / 2, sy: H - 18, tx: x, ty: y, t: 0 });
    }
    function onTouch(e) { e.preventDefault(); shoot(e.changedTouches[0].clientX, e.changedTouches[0].clientY); }
    cv.addEventListener('touchstart', onTouch, { passive: false });
    cv.addEventListener('mousedown', function (e) { shoot(e.clientX, e.clientY); });

    function resolve(s) {
      var hitIdx = -1;
      for (var i = 0; i < targets.length; i++) {
        var dx = targets[i].x - s.tx, dy = targets[i].y - s.ty;
        if (dx * dx + dy * dy <= (targets[i].r + 6) * (targets[i].r + 6)) { hitIdx = i; break; }
      }
      if (hitIdx >= 0) {
        var t = targets[hitIdx];
        splats.push({ x: t.x, y: t.y, t: 0, hit: true });
        targets.splice(hitIdx, 1);
        respawn.push(0.7);
        score++;
        sc.textContent = '🎯 ' + score + ' / ' + TARGET;
      } else {
        splats.push({ x: s.tx, y: s.ty, t: 0, hit: false });
      }
    }
    function update(dt) {
      for (var i = 0; i < targets.length; i++) {
        var t = targets[i];
        t.x += t.v * dt;
        if (t.x < t.r) { t.x = t.r; t.v = Math.abs(t.v); }
        if (t.x > W - t.r) { t.x = W - t.r; t.v = -Math.abs(t.v); }
      }
      var live = [];
      for (var j = 0; j < shots.length; j++) {
        shots[j].t += dt;
        if (shots[j].t >= DUR) resolve(shots[j]); else live.push(shots[j]);
      }
      shots = live;
      var rs = [];
      for (var k = 0; k < respawn.length; k++) {
        respawn[k] -= dt;
        if (respawn[k] <= 0) addTarget(); else rs.push(respawn[k]);
      }
      respawn = rs;
      var sp = [];
      for (var m = 0; m < splats.length; m++) { splats[m].t += dt; if (splats[m].t < 0.45) sp.push(splats[m]); }
      splats = sp;
      if (score >= TARGET) end(true);
      else if (ammo <= 0 && shots.length === 0) end(false);
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      var i;
      for (i = 0; i < targets.length; i++) {
        var t = targets[i];
        ctx.fillStyle = '#c0283d'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.7, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#c0283d'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.42, 0, 6.2832); ctx.fill();
        ctx.fillStyle = '#ffd93d'; ctx.beginPath(); ctx.arc(t.x, t.y, t.r * 0.16, 0, 6.2832); ctx.fill();
      }
      for (i = 0; i < splats.length; i++) {
        var s = splats[i], u = s.t / 0.45;
        ctx.globalAlpha = 1 - u;
        ctx.fillStyle = s.hit ? '#ffd93d' : '#fff';
        ctx.beginPath(); ctx.arc(s.x, s.y, 8 + u * (s.hit ? 26 : 14), 0, 6.2832); ctx.fill();
        ctx.globalAlpha = 1;
      }
      for (i = 0; i < shots.length; i++) {
        var b = shots[i], p = b.t / DUR;
        var x = b.sx + (b.tx - b.sx) * p, y = b.sy + (b.ty - b.sy) * p - Math.sin(p * 3.1416) * 30;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 9 - p * 4, 0, 6.2832); ctx.fill();
      }
      ctx.fillStyle = '#e6efff'; ctx.fillRect(0, H - 26, W, 26);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(W / 2, H - 14, 12, 0, 6.2832); ctx.fill();
    }
    function frame(t) {
      if (over) return;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
      last = t;
      update(dt); draw();
      if (!over) raf = requestAnimationFrame(frame);
    }
    function end(win) {
      if (over) return;
      over = true; draw();
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Tir parfait ! 🎉' : 'Plus de boules de neige… 😅' }));
      done(win ? 'win' : 'lose');
    }
    raf = requestAnimationFrame(frame);
    return function () { over = true; cancelAnimationFrame(raf); };
  };
})();
