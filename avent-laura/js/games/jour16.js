/* Jour 16 : Cartes à gratter — gratte les 3 cartes (≥ 60 % chacune) en 45 s pour découvrir nos mots */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[16] = function (container, done) {
    var U = window.Utils, C = window.CONFIG;
    var TIME = 45, SEUIL = 0.6, over = false, timeLeft = TIME, iv = 0, found = 0;
    var words = U.shuffle((C.motsMeles || ['SEVILLE', 'MAMBA', 'BUDAPEST']).slice()).slice(0, 3);
    var EMO = { SEVILLE: '☀️', ISG: '💻', MAMBA: '🍹', CRETE: '🏝️', BUDAPEST: '🏰', LAURA: '💛', BOXE: '🥊', POTTER: '⚡', LILLE: '🏙️', TERRASSE: '🌙' };

    var sc = U.el('span', { text: '✨ 0 / 3' });
    var tm = U.el('span', { text: '⏱ ' + TIME + 's' });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [sc, tm]));
    var grid = U.el('div', { 'class': 'sc-grid' });
    container.appendChild(grid);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Frotte avec ton doigt pour gratter la couche dorée.' }));

    var cards = words.map(function (w) {
      var under = U.el('div', { 'class': 'sc-under' }, [
        U.el('span', { 'class': 'sc-emo', text: EMO[w] || '💝' }),
        U.el('span', { 'class': 'sc-word', text: w.charAt(0) + w.slice(1).toLowerCase() })
      ]);
      var cv = U.el('canvas', { 'class': 'sc-cover' });
      var card = U.el('div', { 'class': 'sc-card' }, [under, cv]);
      grid.appendChild(card);
      return { card: card, cv: cv, done: false, moves: 0 };
    });

    function paint(c) {
      var r = c.cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      c.cv.width = Math.max(10, Math.round(r.width * dpr)); c.cv.height = Math.max(10, Math.round(r.height * dpr));
      var x = c.cv.getContext('2d');
      c.ctx = x; c.dpr = dpr;
      var g = x.createLinearGradient(0, 0, c.cv.width, c.cv.height);
      g.addColorStop(0, '#f7d774'); g.addColorStop(0.5, '#e0a93a'); g.addColorStop(1, '#f4c95d');
      x.fillStyle = g; x.fillRect(0, 0, c.cv.width, c.cv.height);
      x.fillStyle = 'rgba(255,255,255,.18)';
      for (var i = 0; i < 40; i++) { x.beginPath(); x.arc(Math.random() * c.cv.width, Math.random() * c.cv.height, (1 + Math.random() * 2) * dpr, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(90,40,0,.55)'; x.font = 'bold ' + (13 * dpr) + 'px Quicksand, sans-serif'; x.textAlign = 'center';
      x.fillText('Gratte-moi ✨', c.cv.width / 2, c.cv.height / 2 + 5 * dpr);
      x.globalCompositeOperation = 'destination-out';
    }
    function cleared(c) {
      var d = c.ctx.getImageData(0, 0, c.cv.width, c.cv.height).data, tot = 0, clr = 0;
      for (var i = 3; i < d.length; i += 4 * 24) { tot++; if (d[i] < 40) clr++; }
      return clr / tot;
    }
    function scratch(c, e) {
      if (over || c.done) return;
      var r = c.cv.getBoundingClientRect();
      var px = (e.clientX - r.left) * c.dpr, py = (e.clientY - r.top) * c.dpr;
      c.ctx.beginPath();
      if (c.last) { c.ctx.lineWidth = 34 * c.dpr; c.ctx.lineCap = 'round'; c.ctx.moveTo(c.last[0], c.last[1]); c.ctx.lineTo(px, py); c.ctx.stroke(); }
      c.ctx.beginPath(); c.ctx.arc(px, py, 17 * c.dpr, 0, 7); c.ctx.fill();
      c.last = [px, py];
      if (++c.moves % 6 === 0 && cleared(c) >= SEUIL) reveal(c);
    }
    function reveal(c) {
      c.done = true; found++;
      c.card.classList.add('done');
      sc.textContent = '✨ ' + found + ' / 3';
      var r = c.card.getBoundingClientRect();
      U.confetti({ count: 40, spread: 2, power: 0.6, x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight });
      if (found >= 3) end(true);
    }
    var handlers = [];
    cards.forEach(function (c) {
      paint(c);
      function down(e) { e.preventDefault(); c.drag = true; c.last = null; try { c.cv.setPointerCapture(e.pointerId); } catch (x) {} scratch(c, e); }
      function move(e) { if (c.drag) { e.preventDefault(); scratch(c, e); } }
      function up() { c.drag = false; c.last = null; if (!c.done && cleared(c) >= SEUIL) reveal(c); }
      c.cv.addEventListener('pointerdown', down);
      c.cv.addEventListener('pointermove', move);
      c.cv.addEventListener('pointerup', up);
      c.cv.addEventListener('pointercancel', up);
    });

    function end(win) {
      if (over) return;
      over = true; clearInterval(iv);
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Trois souvenirs grattés ! 💛' : 'Le temps est passé trop vite ⏰' }));
      done(win ? 'win' : 'lose');
    }
    iv = setInterval(function () {
      if (over) return;
      timeLeft--;
      tm.textContent = '⏱ ' + Math.max(0, timeLeft) + 's';
      if (timeLeft <= 0) end(false);
    }, 1000);
    return function () { over = true; clearInterval(iv); };
  };
})();
