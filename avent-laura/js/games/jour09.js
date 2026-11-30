/* Jour 9 : Attraper les cadeaux qui tombent avec un panier (12 cadeaux en 40 s) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[9] = function (container, done) {
    var U = window.Utils;
    var TARGET = 12, TIME = 40;
    var W = Math.max(260, Math.min(container.clientWidth || 320, 380));
    var H = Math.round(W * 1.15);

    var sc = U.el('span', { text: '🎁 0 / ' + TARGET });
    var tm = U.el('span', { text: '⏱ ' + TIME + 's' });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [sc, tm]));
    var cv = U.el('canvas', { 'class': 'catch-canvas', width: W, height: H });
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    container.appendChild(cv);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Glisse ton doigt pour déplacer le panier' }));
    var ctx = cv.getContext('2d');

    var bw = Math.round(W * 0.22), bh = 26, bx = W / 2, by = H - bh - 10;
    var items = [], score = 0, timeLeft = TIME, spawn = 0.4, over = false, raf = 0, last = 0, flash = 0;
    var keys = { l: false, r: false };

    function setX(clientX) {
      var r = cv.getBoundingClientRect();
      bx = Math.max(bw / 2, Math.min(W - bw / 2, (clientX - r.left) * (W / r.width)));
    }
    function onTouch(e) { e.preventDefault(); setX(e.touches[0].clientX); }
    function onMouse(e) { setX(e.clientX); }
    function onKey(e, v) {
      if (e.key === 'ArrowLeft') keys.l = v;
      else if (e.key === 'ArrowRight') keys.r = v;
    }
    function kd(e) { onKey(e, true); }
    function ku(e) { onKey(e, false); }
    cv.addEventListener('touchstart', onTouch, { passive: false });
    cv.addEventListener('touchmove', onTouch, { passive: false });
    cv.addEventListener('mousemove', onMouse);
    cv.addEventListener('mousedown', onMouse);
    document.addEventListener('keydown', kd);
    document.addEventListener('keyup', ku);

    function update(dt) {
      timeLeft -= dt;
      if (timeLeft <= 0) { timeLeft = 0; end(score >= TARGET); return; }
      if (keys.l) bx = Math.max(bw / 2, bx - 320 * dt);
      if (keys.r) bx = Math.min(W - bw / 2, bx + 320 * dt);
      spawn -= dt;
      if (spawn <= 0) {
        spawn = 0.6 + Math.random() * 0.5;
        var rnd = Math.random();
        items.push({
          x: U.rand(22, W - 22), y: -20, v: 110 + U.rand(0, 50) + (TIME - timeLeft) * 2.5,
          kind: rnd < 0.17 ? 'coal' : (rnd < 0.28 ? 'gold' : 'gift')
        });
      }
      var alive = [];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        it.y += it.v * dt;
        var caught = it.y > by - 8 && it.y < by + bh * 0.7 && Math.abs(it.x - bx) < bw / 2 + 8;
        if (caught) {
          if (it.kind === 'coal') { score = Math.max(0, score - 1); flash = 0.3; }
          else score += (it.kind === 'gold' ? 2 : 1);
          sc.textContent = '🎁 ' + Math.min(score, TARGET) + ' / ' + TARGET;
          continue;
        }
        if (it.y < H + 24) alive.push(it);
      }
      items = alive;
      tm.textContent = '⏱ ' + Math.ceil(timeLeft) + 's';
      if (score >= TARGET) end(true);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        if (it.kind === 'coal') {
          ctx.fillStyle = '#2a2a35';
          ctx.beginPath(); ctx.arc(it.x, it.y, 11, 0, 6.2832); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.25)';
          ctx.beginPath(); ctx.arc(it.x - 4, it.y - 4, 3, 0, 6.2832); ctx.fill();
        } else {
          ctx.font = (it.kind === 'gold' ? 34 : 28) + 'px serif';
          ctx.fillText(it.kind === 'gold' ? '🌟' : '🎁', it.x, it.y);
        }
      }
      /* panier */
      ctx.fillStyle = flash > 0 ? '#c0283d' : '#b9803f';
      ctx.beginPath();
      ctx.moveTo(bx - bw / 2, by);
      ctx.lineTo(bx + bw / 2, by);
      ctx.lineTo(bx + bw / 2 - 8, by + bh);
      ctx.lineTo(bx - bw / 2 + 8, by + bh);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7a4d1f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx - bw / 2 + 4, by + 9); ctx.lineTo(bx + bw / 2 - 4, by + 9);
      ctx.moveTo(bx - bw / 2 + 7, by + 18); ctx.lineTo(bx + bw / 2 - 7, by + 18); ctx.stroke();
      ctx.strokeStyle = '#e0a93a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(bx - bw / 2, by); ctx.lineTo(bx + bw / 2, by); ctx.stroke();
    }

    function frame(t) {
      if (over) return;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
      last = t;
      if (flash > 0) flash -= dt;
      update(dt);
      draw();
      if (!over) raf = requestAnimationFrame(frame);
    }
    function end(win) {
      if (over) return;
      over = true;
      draw();
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Panier plein ! 🎉' : 'Temps écoulé ⏰' }));
      done(win ? 'win' : 'lose');
    }

    raf = requestAnimationFrame(frame);
    return function () {
      over = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', kd);
      document.removeEventListener('keyup', ku);
    };
  };
})();
