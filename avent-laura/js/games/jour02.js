/* Jour 2 : Taquin 3x3 avec la photo 1 (80 coups max) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[2] = function (container, done) {
    var U = window.Utils, C = window.CONFIG;
    var MAX = 80;
    var S = Math.max(240, Math.min(container.clientWidth || 320, 330));
    var src = C.photos.photo1;
    var timers = [];
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }

    var movesEl = U.el('span', { text: 'Coups : 0 / ' + MAX });
    container.appendChild(U.el('div', { 'class': 'g-hud', style: 'max-width:' + S + 'px' }, [movesEl]));
    var board = U.el('div', { 'class': 'tq-board', style: 'width:' + S + 'px;height:' + S + 'px' });
    container.appendChild(board);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Touche une pièce à côté du trou pour la glisser' }));

    function neighbors(c) {
      var r = Math.floor(c / 3), k = c % 3, a = [];
      if (r > 0) a.push(c - 3);
      if (r < 2) a.push(c + 3);
      if (k > 0) a.push(c - 1);
      if (k < 2) a.push(c + 1);
      return a;
    }
    var pos = [], empty = 8, moves = 0, over = false, nodes = [];
    for (var t = 0; t < 9; t++) pos[t] = t;
    function tileAt(cell) {
      for (var i = 0; i < 8; i++) if (pos[i] === cell) return i;
      return -1;
    }
    function solved() {
      for (var i = 0; i < 8; i++) if (pos[i] !== i) return false;
      return true;
    }
    do {
      var last = -1;
      for (var k = 0; k < 40; k++) {
        var opts = neighbors(empty).filter(function (x) { return x !== last; });
        var m = U.pick(opts), tt = tileAt(m);
        pos[tt] = empty; last = empty; empty = m;
      }
    } while (solved());

    function place(node, cell) {
      node.style.left = (cell % 3) * 33.3333 + '%';
      node.style.top = Math.floor(cell / 3) * 33.3333 + '%';
    }
    for (var i = 0; i < 9; i++) {
      var n = U.el('div', { 'class': 'tq-tile' }, [U.el('span', { text: String(i + 1) })]);
      n.style.backgroundImage = 'url(' + src + ')';
      n.style.backgroundSize = '300% 300%';
      n.style.backgroundPosition = ((i % 3) * 50) + '% ' + (Math.floor(i / 3) * 50) + '%';
      if (i === 8) n.style.display = 'none';
      else place(n, pos[i]);
      nodes.push(n);
      board.appendChild(n);
      (function (tile) {
        n.addEventListener('click', function () { tap(tile); });
      })(i);
    }

    function tap(tile) {
      if (over || tile === 8) return;
      if (neighbors(empty).indexOf(pos[tile]) < 0) return;
      var c = pos[tile];
      pos[tile] = empty; empty = c;
      place(nodes[tile], pos[tile]);
      moves++;
      movesEl.textContent = 'Coups : ' + moves + ' / ' + MAX;
      if (solved()) finish(true);
      else if (moves >= MAX) finish(false);
    }
    function finish(win) {
      over = true;
      if (win) {
        place(nodes[8], 8);
        nodes[8].style.display = 'block';
        for (var j = 0; j < 9; j++) { nodes[j].style.border = '0'; nodes[j].firstChild.style.display = 'none'; }
      }
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Photo reconstituée ! 🎉' : 'Trop de coups… 😅' }));
      later(900, function () { done(win ? 'win' : 'lose'); });
    }
    return function () { timers.forEach(clearTimeout); };
  };
})();
