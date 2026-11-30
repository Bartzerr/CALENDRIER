/* Jour 10 : Éclater les boules de Noël qui montent (15 boules en 40 s) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[10] = function (container, done) {
    var U = window.Utils;
    var TARGET = 15, TIME = 40;
    var W = Math.max(260, Math.min(container.clientWidth || 320, 380));
    var H = Math.round(W * 1.2);
    var COLS = ['#c0283d', '#f4c95d', '#4aa3df', '#8e5bd6', '#ec5f9e', '#58c27d'];

    var sc = U.el('span', { text: '🎈 0 / ' + TARGET });
    var tm = U.el('span', { text: '⏱ ' + TIME + 's' });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [sc, tm]));
    var cv = U.el('canvas', { 'class': 'catch-canvas', width: W, height: H });
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    container.appendChild(cv);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Touche les boules pour les éclater' }));
    var ctx = cv.getContext('2d');

    var balls = [], pops = [], score = 0, timeLeft = TIME, spawn = 0.2, over = false, raf = 0, last = 0, clock = 0;

    function tapAt(cx, cy) {
      if (over) return;
      var r = cv.getBoundingClientRect();
      var x = (cx - r.left) * (W / r.width), y = (cy - r.top) * (H / r.height);
      for (var i = balls.length - 1; i >= 0; i--) {
        var b = balls[i], bx = b.x + Math.sin(b.ph + clock * 2) * 10;
        var dx = x - bx, dy = y - b.y, rr = b.r + 10;
        if (dx * dx + dy * dy <= rr * rr) {
          pops.push({ x: bx, y: b.y, t: 0, c: b.c, r: b.r });
          balls.splice(i, 1);
          score++;
          sc.textContent = '🎈 ' + score + ' / ' + TARGET;
          if (score >= TARGET) end(true);
          return;
        }
      }
    }
    function onTouch(e) {
      e.preventDefault();
      for (var i = 0; i < e.changedTouches.length; i++) tapAt(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
    }
    function onMouse(e) { tapAt(e.clientX, e.clientY); }
    cv.addEventListener('touchstart', onTouch, { passive: false });
    cv.addEventListener('mousedown', onMouse);

    function update(dt) {
      clock += dt;
      timeLeft -= dt;
      if (timeLeft <= 0) { timeLeft = 0; end(score >= TARGET); return; }
      spawn -= dt;
      if (spawn <= 0) {
        spawn = 0.45 + Math.random() * 0.35;
        var r = U.rand(20, 29);
        balls.push({ x: U.rand(r + 10, W - r - 10), y: H + r, r: r, v: U.rand(70, 115) + (TIME - timeLeft) * 1.5,
          ph: U.rand(0, 6.28), c: COLS[Math.floor(Math.random() * COLS.length)] });
      }
      var alive = [];
      for (var i = 0; i < balls.length; i++) {
        balls[i].y -= balls[i].v * dt;
        if (balls[i].y > -balls[i].r - 12) alive.push(balls[i]);
      }
      balls = alive;
      var ps = [];
      for (var j = 0; j < pops.length; j++) { pops[j].t += dt; if (pops[j].t < 0.35) ps.push(pops[j]); }
      pops = ps;
      tm.textContent = '⏱ ' + Math.ceil(timeLeft) + 's';
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < balls.length; i++) {
        var b = balls[i], x = b.x + Math.sin(b.ph + clock * 2) * 10;
        ctx.strokeStyle = 'rgba(244,201,93,.5)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, b.y + b.r); ctx.lineTo(x + Math.sin(b.ph + clock * 2 + 1) * 4, b.y + b.r + 18); ctx.stroke();
        ctx.fillStyle = '#e0a93a'; ctx.fillRect(x - 4, b.y - b.r - 6, 8, 7);
        ctx.fillStyle = b.c; ctx.beginPath(); ctx.arc(x, b.y, b.r, 0, 6.2832); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.25, b.r * 0.15, -0.6, 0, 6.2832); ctx.fill();
      }
      for (var j = 0; j < pops.length; j++) {
        var p = pops[j], u = p.t / 0.35;
        ctx.globalAlpha = 1 - u; ctx.strokeStyle = p.c; ctx.lineWidth = 4 * (1 - u) + 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + u * 1.2), 0, 6.2832); ctx.stroke();
        ctx.fillStyle = '#fff';
        for (var k = 0; k < 6; k++) {
          var a = k * 1.047 + 0.3, d = p.r * (0.6 + u * 1.6);
          ctx.fillRect(p.x + Math.cos(a) * d - 2, p.y + Math.sin(a) * d - 2, 4, 4);
        }
        ctx.globalAlpha = 1;
      }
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
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Toutes éclatées ! 🎉' : 'Temps écoulé ⏰' }));
      done(win ? 'win' : 'lose');
    }
    raf = requestAnimationFrame(frame);
    return function () { over = true; cancelAnimationFrame(raf); };
  };
})();
