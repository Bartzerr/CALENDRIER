/* Jour 3 : Puzzle de 9 pièces (photo 2) : touche une pièce, puis son emplacement (8 erreurs max) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[3] = function (container, done) {
    var U = window.Utils, C = window.CONFIG;
    var MAXERR = 8;
    var S = Math.max(240, Math.min(container.clientWidth || 320, 330));
    var src = C.photos.photo2;
    var timers = [];
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }

    var errEl = U.el('span', { text: 'Erreurs : 0 / ' + MAXERR });
    var placedEl = U.el('span', { text: 'Placées : 0 / 9' });
    container.appendChild(U.el('div', { 'class': 'g-hud', style: 'max-width:' + S + 'px' }, [errEl, placedEl]));

    function paint(node, idx) {
      node.style.backgroundImage = 'url(' + src + ')';
      node.style.backgroundSize = '300% 300%';
      node.style.backgroundPosition = ((idx % 3) * 50) + '% ' + (Math.floor(idx / 3) * 50) + '%';
    }

    var board = U.el('div', { 'class': 'pz-board', style: 'width:' + S + 'px;height:' + S + 'px' });
    board.appendChild(U.el('div', { 'class': 'pz-ghost', style: 'background-image:url(' + src + ')' }));
    var slots = [];
    for (var i = 0; i < 9; i++) {
      var s = U.el('div', { 'class': 'pz-slot', role: 'button' });
      s.style.left = (i % 3) * 33.3333 + '%';
      s.style.top = Math.floor(i / 3) * 33.3333 + '%';
      slots.push({ idx: i, node: s, filled: false });
      board.appendChild(s);
      (function (slot) { s.addEventListener('click', function () { tapSlot(slot); }); })(slots[i]);
    }
    container.appendChild(board);

    var ps = Math.floor(S / 5);
    var tray = U.el('div', { 'class': 'pz-tray', style: 'width:' + S + 'px' });
    var pieces = [];
    var order = [];
    for (var j = 0; j < 9; j++) order.push(j);
    U.shuffle(order).forEach(function (idx) {
      var p = U.el('div', { 'class': 'pz-piece', style: 'width:' + ps + 'px;height:' + ps + 'px', role: 'button' });
      paint(p, idx);
      var piece = { idx: idx, node: p, used: false };
      p.addEventListener('click', function () { choose(piece); });
      pieces.push(piece);
      tray.appendChild(p);
    });
    container.appendChild(tray);
    var msg = U.el('p', { 'class': 'g-tip', text: 'Touche une pièce, puis son emplacement' });
    container.appendChild(msg);

    var sel = null, errors = 0, placed = 0, over = false;
    function choose(p) {
      if (over || p.used) return;
      if (sel) sel.node.className = 'pz-piece';
      if (sel === p) { sel = null; return; }
      sel = p;
      p.node.className = 'pz-piece sel';
    }
    function tapSlot(slot) {
      if (over || slot.filled) return;
      if (!sel) { msg.textContent = 'Choisis d\'abord une pièce en bas 👇'; return; }
      if (sel.idx === slot.idx) {
        slot.filled = true;
        paint(slot.node, slot.idx);
        slot.node.className = 'pz-slot filled';
        sel.used = true;
        sel.node.style.visibility = 'hidden';
        sel = null;
        placed++;
        placedEl.textContent = 'Placées : ' + placed + ' / 9';
        msg.textContent = 'Bien joué !';
        if (placed === 9) finish(true);
      } else {
        errors++;
        errEl.textContent = 'Erreurs : ' + errors + ' / ' + MAXERR;
        msg.textContent = 'Pas ici… essaie ailleurs 🙈';
        slot.node.className = 'pz-slot bad';
        later(450, function () { if (!slot.filled) slot.node.className = 'pz-slot'; });
        if (errors >= MAXERR) finish(false);
      }
    }
    function finish(win) {
      over = true;
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Puzzle terminé ! 🎉' : 'Trop d\'erreurs… 😅' }));
      later(900, function () { done(win ? 'win' : 'lose'); });
    }
    return function () { timers.forEach(clearTimeout); };
  };
})();
