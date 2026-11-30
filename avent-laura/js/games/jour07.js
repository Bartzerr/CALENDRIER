/* Jour 7 : Mots mêlés (10 mots, 10x10, glisse le doigt ou touche début puis fin, 3 min) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[7] = function (container, done) {
    var U = window.Utils, C = window.CONFIG;
    var N = 10, TIME = 180;
    var words = C.motsMeles.map(function (w) { return w.toUpperCase().replace(/[^A-Z]/g, ''); });
    var DIRS = [[0, 1], [1, 0], [1, 1]];

    /* ----- génération de la grille ----- */
    var g;
    function build() {
      var order = words.slice().sort(function (a, b) { return b.length - a.length; });
      for (var attempt = 0; attempt < 80; attempt++) {
        g = [];
        for (var i = 0; i < N * N; i++) g.push(null);
        var ok = true;
        for (var w = 0; w < order.length && ok; w++) {
          var word = order[w], placed = false;
          for (var t = 0; t < 300 && !placed; t++) {
            var d = U.pick(DIRS);
            var r = Math.floor(Math.random() * N), c = Math.floor(Math.random() * N);
            var er = r + d[0] * (word.length - 1), ec = c + d[1] * (word.length - 1);
            if (er >= N || ec >= N) continue;
            var fits = true;
            for (var k = 0; k < word.length; k++) {
              var v = g[(r + d[0] * k) * N + c + d[1] * k];
              if (v !== null && v !== word[k]) { fits = false; break; }
            }
            if (!fits) continue;
            for (var k2 = 0; k2 < word.length; k2++) g[(r + d[0] * k2) * N + c + d[1] * k2] = word[k2];
            placed = true;
          }
          if (!placed) ok = false;
        }
        if (ok) break;
      }
      var abc = 'ABCDEFGHIJLMNOPRSTUV';
      for (var j = 0; j < g.length; j++) if (g[j] === null) g[j] = abc.charAt(Math.floor(Math.random() * abc.length));
    }
    build();

    /* ----- interface ----- */
    var S = Math.max(240, Math.min(container.clientWidth || 320, 340));
    var cell = Math.floor(S / N);
    var found = 0, over = false, timeLeft = TIME;
    var foundEl = U.el('span', { text: 'Mots : 0 / ' + words.length });
    var timeEl = U.el('span', { text: '⏱ ' + TIME + 's' });
    container.appendChild(U.el('div', { 'class': 'g-hud', style: 'max-width:' + (cell * N) + 'px' }, [foundEl, timeEl]));

    var gridEl = U.el('div', { 'class': 'ws-grid', style: 'width:' + (cell * N) + 'px;grid-template-columns:repeat(' + N + ',' + cell + 'px);font-size:' + Math.round(cell * 0.52) + 'px' });
    var cells = [];
    for (var i = 0; i < N * N; i++) {
      var el = U.el('div', { 'class': 'ws-cell', 'data-i': i, text: g[i], style: 'width:' + cell + 'px;height:' + cell + 'px;line-height:' + cell + 'px' });
      cells.push(el); gridEl.appendChild(el);
    }
    container.appendChild(gridEl);

    var listEl = U.el('div', { 'class': 'ws-list' });
    var wordEls = {};
    words.forEach(function (w) {
      var sp = U.el('span', { 'class': 'ws-word', text: w });
      wordEls[w] = sp; listEl.appendChild(sp);
    });
    container.appendChild(listEl);

    var remaining = words.slice(), start = null, pending = null, line = [], moved = false, dragging = false, colorN = 0;

    function rc(i) { return { r: Math.floor(i / N), c: i % N }; }
    function lineCells(a, b) {
      var A = rc(a), B = rc(b);
      var dr = B.r - A.r, dc = B.c - A.c;
      var sr = dr > 0 ? 1 : (dr < 0 ? -1 : 0), sc = dc > 0 ? 1 : (dc < 0 ? -1 : 0);
      if (Math.abs(dr) * 2 < Math.abs(dc)) sr = 0;
      if (Math.abs(dc) * 2 < Math.abs(dr)) sc = 0;
      if (sr === 0 && sc === 0) return [a];
      var len = (sr !== 0 && sc !== 0) ? Math.min(Math.abs(dr), Math.abs(dc)) : Math.max(Math.abs(dr), Math.abs(dc));
      var out = [];
      for (var k = 0; k <= len; k++) {
        var r = A.r + sr * k, c = A.c + sc * k;
        if (r < 0 || r >= N || c < 0 || c >= N) break;
        out.push(r * N + c);
      }
      return out;
    }
    function paintSel(list) {
      for (var i = 0; i < cells.length; i++) {
        cells[i].className = cells[i].className.replace(' sel', '');
      }
      for (var j = 0; j < list.length; j++) cells[list[j]].className += ' sel';
    }
    function commit(list) {
      paintSel([]);
      if (list.length < 2) return;
      var str = list.map(function (i) { return g[i]; }).join('');
      var rev = str.split('').reverse().join('');
      var hit = remaining.indexOf(str) >= 0 ? str : (remaining.indexOf(rev) >= 0 ? rev : null);
      if (!hit) return;
      remaining.splice(remaining.indexOf(hit), 1);
      var col = (colorN++ % 5) + 1;
      list.forEach(function (i) { cells[i].className = 'ws-cell found f' + col; });
      wordEls[hit].className = 'ws-word found';
      found++;
      foundEl.textContent = 'Mots : ' + found + ' / ' + words.length;
      if (found === words.length) finish(true);
    }
    function cellAt(x, y) {
      var e = document.elementFromPoint(x, y);
      if (e && e.getAttribute && e.getAttribute('data-i') !== null) return +e.getAttribute('data-i');
      return null;
    }
    function down(i) {
      if (over || i === null) return;
      start = i; dragging = true; moved = false;
      if (pending === null) { line = [i]; paintSel(line); }
    }
    function move(i) {
      if (!dragging || i === null || i === start) return;
      moved = true;
      line = lineCells(start, i);
      paintSel(line);
    }
    function up(i) {
      if (!dragging) return;
      dragging = false;
      if (moved) { commit(line); pending = null; return; }
      if (pending === null) { pending = start; paintSel([start]); return; }
      if (pending === start) { pending = null; paintSel([]); return; }
      commit(lineCells(pending, start));
      pending = null;
    }
    var lastTouch = null;
    gridEl.addEventListener('touchstart', function (e) {
      e.preventDefault();
      var t = e.touches[0]; lastTouch = cellAt(t.clientX, t.clientY); down(lastTouch);
    }, { passive: false });
    gridEl.addEventListener('touchmove', function (e) {
      e.preventDefault();
      var t = e.touches[0]; var i = cellAt(t.clientX, t.clientY);
      if (i !== null) lastTouch = i;
      move(i);
    }, { passive: false });
    gridEl.addEventListener('touchend', function (e) { e.preventDefault(); up(lastTouch); }, { passive: false });
    gridEl.addEventListener('mousedown', function (e) { down(cellAt(e.clientX, e.clientY)); });
    gridEl.addEventListener('mousemove', function (e) { move(cellAt(e.clientX, e.clientY)); });
    document.addEventListener('mouseup', onMouseUp);
    function onMouseUp(e) { up(cellAt(e.clientX, e.clientY)); }

    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Glisse sur un mot, ou touche sa 1re puis sa dernière lettre' }));

    var iv = setInterval(function () {
      if (over) return;
      timeLeft--;
      timeEl.textContent = '⏱ ' + Math.max(0, timeLeft) + 's';
      if (timeLeft <= 0) finish(false);
    }, 1000);
    var endT = 0;
    function finish(win) {
      if (over) return;
      over = true; clearInterval(iv);
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Tous les mots trouvés ! 🎉' : 'Temps écoulé ⏰' }));
      endT = setTimeout(function () { done(win ? 'win' : 'lose'); }, 700);
    }
    return function () {
      over = true; clearInterval(iv); clearTimeout(endT);
      document.removeEventListener('mouseup', onMouseUp);
    };
  };
})();
