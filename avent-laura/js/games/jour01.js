/* Jour 1 : Memory (3 photos + 3 icônes de Noël = 6 paires, 16 essais max) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[1] = function (container, done) {
    var U = window.Utils, C = window.CONFIG;
    var MAX = 16;
    var timers = [];
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }

    var defs = [];
    [C.photos.photo1, C.photos.photo2, C.photos.photo3].forEach(function (src, i) {
      defs.push({ id: 'p' + i, photo: src }, { id: 'p' + i, photo: src });
    });
    U.shuffle(C.iconesNoel.slice()).slice(0, 3).forEach(function (ic, i) {
      defs.push({ id: 'i' + i, icon: ic }, { id: 'i' + i, icon: ic });
    });
    U.shuffle(defs);

    var hud = U.el('div', { 'class': 'g-hud' });
    var tries = U.el('span', { text: 'Essais : 0 / ' + MAX });
    var pairs = U.el('span', { text: 'Paires : 0 / 6' });
    hud.appendChild(tries); hud.appendChild(pairs);
    var grid = U.el('div', { 'class': 'mem-grid' });
    container.appendChild(hud);
    container.appendChild(grid);

    var cards = [], first = null, lock = true, moves = 0, found = 0, over = false;

    defs.forEach(function (d) {
      var face = U.el('div', { 'class': 'mem-face mem-front' });
      if (d.photo) {
        var img = U.el('img', { src: d.photo, alt: '', draggable: 'false' });
        img.onerror = function () { face.removeChild(img); face.textContent = '📸'; };
        face.appendChild(img);
      } else {
        face.textContent = d.icon;
      }
      var inner = U.el('div', { 'class': 'mem-inner' }, [U.el('div', { 'class': 'mem-face mem-back', text: '❄' }), face]);
      var card = U.el('div', { 'class': 'mem-card', role: 'button' }, [inner]);
      var c = { id: d.id, node: card, open: false, done: false };
      card.addEventListener('click', function () { flip(c); });
      cards.push(c);
      grid.appendChild(card);
    });

    function show(c, on) {
      c.open = on;
      c.node.className = 'mem-card' + (on ? ' flipped' : '') + (c.done ? ' matched' : '');
    }
    function flip(c) {
      if (lock || over || c.open || c.done) return;
      show(c, true);
      if (!first) { first = c; return; }
      var a = first, b = c;
      first = null; lock = true; moves++;
      tries.textContent = 'Essais : ' + moves + ' / ' + MAX;
      if (a.id === b.id) {
        a.done = b.done = true; found++;
        show(a, true); show(b, true);
        pairs.textContent = 'Paires : ' + found + ' / 6';
        if (found === 6) { finish(true); return; }
        lock = false;
      } else {
        later(750, function () { show(a, false); show(b, false); lock = false; });
      }
      if (moves >= MAX && found < 6) {
        later(800, function () { finish(false); });
      }
    }
    function finish(win) {
      if (over) return;
      over = true; lock = true;
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Toutes les paires ! 🎉' : 'Plus d\'essais… 😅' }));
      later(500, function () { done(win ? 'win' : 'lose'); });
    }

    /* aperçu de 1,6 s pour se lancer en douceur */
    cards.forEach(function (c) { show(c, true); });
    later(1600, function () { cards.forEach(function (c) { show(c, false); }); lock = false; });

    return function () { timers.forEach(clearTimeout); };
  };
})();
