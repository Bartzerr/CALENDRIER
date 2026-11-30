/* Jour 12 : Casse-briques avec des flocons (24 flocons, 3 vies) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[12] = function (container, done) {
    var U = window.Utils;
    var LIVES = 3, ROWS = 4, COLS = 6;
    var W = Math.max(260, Math.min(container.clientWidth || 320, 380));
    var H = Math.round(W * 1.25);
    var PAD = 10, GAP = 4, BH = 20, TOP = 36;
    var BW = (W - 2 * PAD - (COLS - 1) * GAP) / COLS;
    var SPEED = Math.round(W * 0.75), R = 6;
    var pw = Math.round(W * 0.28), ph = 12, py = H - 30;
    var BCOL = ['#bfe3ff', '#9fd0ff', '#d8ecff', '#8cc1f0'];

    var lv = U.el('span', { text: '❤️❤️❤️' });
    var left = U.el('span', { text: '❄️ ' + (ROWS * COLS) });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [lv, left]));
    var cv = U.el('canvas', { 'class': 'catch-canvas', width: W, height: H });
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    container.appendChild(cv);
    var tip = U.el('p', { 'class': 'g-tip', text: 'Glisse pour bouger la raquette, touche pour lancer la balle' });
    container.appendChild(tip);
    var ctx = cv.getContext('2d');

    var bricks = [], remaining = ROWS * COLS, px = W / 2, lives = LIVES, launched = false, over = false, raf = 0, last = 0;
    var bx = px, by = py - ph / 2 - R, vx = 0, vy = 0;
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        bricks.push({ x: PAD + c * (BW + GAP), y: TOP + r * (BH + GAP), alive: true, col: BCOL[r] });
      }
    }

    function setX(clientX) {
      var rc = cv.getBoundingClientRect();
      px = Math.max(pw / 2, Math.min(W - pw / 2, (clientX - rc.left) * (W / rc.width)));
    }
    function launch() {
      if (launched || over) return;
      launched = true;
      var a = (Math.random() - 0.5) * 0.8;
      vx = SPEED * Math.sin(a); vy = -SPEED * Math.cos(a);
    }
    function onTouch(e) { e.preventDefault(); setX(e.touches[0].clientX); }
    function onTouchStart(e) { onTouch(e); launch(); }
    cv.addEventListener('touchstart', onTouchStart, { passive: false });
    cv.addEventListener('touchmove', onTouch, { passive: false });
    cv.addEventListener('mousemove', function (e) { setX(e.clientX); });
    cv.addEventListener('mousedown', function (e) { setX(e.clientX); launch(); });
    var keys = { l: false, r: false };
    function kd(e) {
      if (e.key === 'ArrowLeft') keys.l = true;
      else if (e.key === 'ArrowRight') keys.r = true;
      else if (e.key === ' ') { e.preventDefault(); launch(); }
    }
    function ku(e) { if (e.key === 'ArrowLeft') keys.l = false; else if (e.key === 'ArrowRight') keys.r = false; }
    document.addEventListener('keydown', kd);
    document.addEventListener('keyup', ku);

    function loseLife() {
      lives--;
      var h = '';
      for (var k = 0; k < lives; k++) h += '❤️';
      lv.textContent = h || '💔';
      launched = false;
      if (lives <= 0) end(false);
    }
    function step(dt) {
      if (!launched) { bx = px; by = py - ph / 2 - R; return; }
      bx += vx * dt; by += vy * dt;
      if (bx < R) { bx = R; vx = Math.abs(vx); }
      if (bx > W - R) { bx = W - R; vx = -Math.abs(vx); }
      if (by < R) { by = R; vy = Math.abs(vy); }
      if (by > H + 10) { loseLife(); return; }
      if (vy > 0 && by + R >= py - ph / 2 && by + R <= py + ph / 2 + 8 && Math.abs(bx - px) < pw / 2 + R) {
        var off = Math.max(-1, Math.min(1, (bx - px) / (pw / 2))), a = off * 1.0;
        vx = SPEED * Math.sin(a); vy = -SPEED * Math.cos(a);
        by = py - ph / 2 - R;
      }
      for (var i = 0; i < bricks.length; i++) {
        var b = bricks[i];
        if (!b.alive) continue;
        if (bx + R > b.x && bx - R < b.x + BW && by + R > b.y && by - R < b.y + BH) {
          var mx = Math.min(bx + R - b.x, b.x + BW - (bx - R)), my = Math.min(by + R - b.y, b.y + BH - (by - R));
          if (mx < my) vx = -vx; else vy = -vy;
          if (Math.abs(vy) < SPEED * 0.25) vy = (vy < 0 ? -1 : 1) * SPEED * 0.25;
          b.alive = false; remaining--;
          left.textContent = '❄️ ' + remaining;
          if (remaining <= 0) { end(true); return; }
          break;
        }
      }
    }
    function update(dt) {
      if (keys.l) px = Math.max(pw / 2, px - 360 * dt);
      if (keys.r) px = Math.min(W - pw / 2, px + 360 * dt);
      var n = Math.ceil(SPEED * dt / 4);
      for (var i = 0; i < n && !over; i++) step(dt / n);
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '14px sans-serif';
      for (var i = 0; i < bricks.length; i++) {
        var b = bricks[i];
        if (!b.alive) continue;
        ctx.fillStyle = b.col;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(b.x, b.y, BW, BH, 5); else ctx.rect(b.x, b.y, BW, BH);
        ctx.fill();
        ctx.fillStyle = '#2a4a80';
        ctx.fillText('❄', b.x + BW / 2, b.y + BH / 2 + 1);
      }
      ctx.fillStyle = '#e0a93a';
      ctx.fillRect(px - pw / 2, py - ph / 2, pw, ph);
      ctx.fillStyle = '#c0283d';
      ctx.fillRect(px - pw / 2 + 6, py - ph / 2 + 3, pw - 12, 4);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(bx, by, R, 0, 6.2832); ctx.fill();
    }
    function frame(t) {
      if (over) return;
      var dt = last ? Math.min(0.04, (t - last) / 1000) : 0.016;
      last = t;
      update(dt); draw();
      if (!over) raf = requestAnimationFrame(frame);
    }
    function end(win) {
      if (over) return;
      over = true; draw();
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Tous les flocons sont tombés ! 🎉' : 'Plus de balles… 😅' }));
      done(win ? 'win' : 'lose');
    }
    raf = requestAnimationFrame(frame);
    return function () {
      over = true; cancelAnimationFrame(raf);
      document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku);
    };
  };
})();
