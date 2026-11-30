/* Jour 11 : Flappy Bird avec un petit renne (8 cannes à sucre à passer, 3 vies) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[11] = function (container, done) {
    var U = window.Utils;
    var TARGET = 8, LIVES = 3;
    var W = Math.max(260, Math.min(container.clientWidth || 320, 380));
    var H = Math.round(W * 1.3);
    var GAP = Math.round(H * 0.31), PW = 46, SPEED = 115, G = 900, FLAP = -290, GROUND = 24;
    var birdX = Math.round(W * 0.27);

    var sc = U.el('span', { text: '🍬 0 / ' + TARGET });
    var lv = U.el('span', { text: '❤️❤️❤️' });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [sc, lv]));
    var cv = U.el('canvas', { 'class': 'catch-canvas', width: W, height: H });
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    container.appendChild(cv);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Touche l\'écran pour battre des ailes (enfin, des bois)' }));
    var ctx = cv.getContext('2d');

    var state = 'ready', y = H / 2, vy = 0, pipes = [], score = 0, lives = LIVES, inv = 0, over = false, raf = 0, last = 0, clock = 0;

    function flap() {
      if (over) return;
      if (state === 'ready') state = 'play';
      vy = FLAP;
    }
    function onTouch(e) { e.preventDefault(); flap(); }
    function onKey(e) { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); flap(); } }
    cv.addEventListener('touchstart', onTouch, { passive: false });
    cv.addEventListener('mousedown', flap);
    document.addEventListener('keydown', onKey);

    function hit(groundOrCeil) {
      if (inv > 0) return;
      lives--;
      var h = '';
      for (var k = 0; k < lives; k++) h += '❤️';
      lv.textContent = h || '💔';
      if (lives <= 0) { end(false); return; }
      inv = 1.6;
      if (groundOrCeil) { y = H * 0.4; vy = 0; } else { vy = -220; }
    }
    function update(dt) {
      clock += dt;
      if (inv > 0) inv -= dt;
      if (state === 'ready') { y = H / 2 + Math.sin(clock * 3) * 8; return; }
      vy += G * dt; y += vy * dt;
      var lastP = pipes[pipes.length - 1];
      if (!lastP || lastP.x < W - 190) {
        pipes.push({ x: W + 10, gy: U.rand(GAP / 2 + 40, H - GROUND - GAP / 2 - 40), passed: false });
      }
      var alive = [];
      for (var i = 0; i < pipes.length; i++) {
        var p = pipes[i];
        p.x -= SPEED * dt;
        if (!p.passed && p.x + PW < birdX - 12) {
          p.passed = true; score++;
          sc.textContent = '🍬 ' + score + ' / ' + TARGET;
          if (score >= TARGET) { end(true); return; }
        }
        if (Math.abs(birdX - (p.x + PW / 2)) < PW / 2 + 11 && (y < p.gy - GAP / 2 + 3 || y > p.gy + GAP / 2 - 3)) hit(false);
        if (p.x > -PW - 10) alive.push(p);
      }
      pipes = alive;
      if (y < 12 || y > H - GROUND - 12) { hit(true); if (y < 12) { y = 12; vy = 0; } if (y > H - GROUND - 12) y = H - GROUND - 12; }
    }
    function cane(x, y0, y1, capTop) {
      ctx.fillStyle = '#fff'; ctx.fillRect(x, y0, PW, y1 - y0);
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y0, PW, y1 - y0); ctx.clip();
      ctx.fillStyle = '#c0283d';
      for (var yy = y0 - 40; yy < y1 + 40; yy += 24) {
        ctx.beginPath(); ctx.moveTo(x, yy + 12); ctx.lineTo(x + PW, yy); ctx.lineTo(x + PW, yy + 12); ctx.lineTo(x, yy + 24); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = '#e0a93a';
      ctx.fillRect(x - 3, capTop ? y1 - 8 : y0, PW + 6, 8);
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pipes.length; i++) {
        var p = pipes[i];
        cane(p.x, 0, p.gy - GAP / 2, true);
        cane(p.x, p.gy + GAP / 2, H - GROUND, false);
      }
      ctx.fillStyle = '#e6efff'; ctx.fillRect(0, H - GROUND, W, GROUND);
      ctx.fillStyle = '#c8d8f2'; ctx.fillRect(0, H - GROUND, W, 3);
      if (inv <= 0 || Math.floor(inv * 10) % 2 === 0) {
        ctx.save();
        ctx.translate(birdX, y);
        ctx.rotate(Math.max(-0.5, Math.min(0.9, vy / 600)));
        ctx.scale(-1, 1);
        ctx.font = '34px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🦌', 0, 0);
        ctx.restore();
      }
      if (state === 'ready') {
        ctx.fillStyle = '#fdf3dc'; ctx.font = '700 18px Quicksand, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('Touche pour décoller !', W / 2, H * 0.3);
      }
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
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Le renne est arrivé ! 🎉' : 'Le renne a besoin de repos… 😴' }));
      done(win ? 'win' : 'lose');
    }
    raf = requestAnimationFrame(frame);
    return function () { over = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); };
  };
})();
