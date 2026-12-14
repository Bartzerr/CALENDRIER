/* Jour 24 : Le grand final — ouvre les 9 cadeaux pour dévoiler la photo, puis le message et le feu d'artifice */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[24] = function (container, done) {
    var U = window.Utils, C = window.CONFIG;
    var over = false, opened = 0, timers = [], iv = 0;
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }

    var frame = U.el('div', { 'class': 'fi-frame' });
    frame.appendChild(U.el('img', { src: C.photos.finale, alt: '' }));
    var tiles = [];
    for (var i = 0; i < 9; i++) {
      var t = U.el('button', { 'class': 'fi-tile', type: 'button', text: '🎁' });
      t.style.left = (i % 3) * 33.333 + '%'; t.style.top = Math.floor(i / 3) * 33.333 + '%';
      t.style.animationDelay = (i * 0.12) + 's';
      t.addEventListener('click', function (e) { open(e.currentTarget); });
      frame.appendChild(t); tiles.push(t);
    }
    var hud = U.el('p', { 'class': 'fi-hud', text: 'Ouvre les 9 cadeaux 🎁 0 / 9' });
    container.appendChild(hud);
    container.appendChild(frame);
    var msg = U.el('div', { 'class': 'fi-msg' });
    container.appendChild(msg);

    function open(t) {
      if (over || t.classList.contains('off')) return;
      t.classList.add('off'); opened++;
      hud.textContent = 'Ouvre les 9 cadeaux 🎁 ' + opened + ' / 9';
      var r = t.getBoundingClientRect();
      U.confetti({ count: 25, spread: 2, power: 0.5, x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight });
      if (opened >= 9) later(500, finale);
    }
    function finale() {
      hud.textContent = 'Joyeux Noël, ' + (C.prenom || 'mon amour') + ' 🎄';
      frame.classList.add('glow');
      var lines = C.messageFinal || [];
      lines.forEach(function (l, k) {
        later(700 + k * 1500, function () { msg.appendChild(U.el('p', { 'class': 'fi-line', text: l })); });
      });
      var n = 0;
      iv = setInterval(function () {
        U.confetti({ count: 70, spread: 3.2, power: 1, x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.35 });
        if (++n >= 8) clearInterval(iv);
      }, 650);
      later(900 + lines.length * 1500, function () {
        var b = U.el('button', { 'class': 'btn', type: 'button', text: 'Ouvrir mon dernier indice 🎁' });
        b.addEventListener('click', function () { if (over) return; over = true; done('win'); });
        container.appendChild(b);
      });
    }
    return function () { over = true; clearInterval(iv); timers.forEach(clearTimeout); };
  };
})();
