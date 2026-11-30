/* Jour 6 : Pendu version bonhomme de neige (7 erreurs max, mot choisi dans la liste selon le jour) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[6] = function (container, done) {
    var U = window.Utils, C = window.CONFIG;
    var NS = 'http://www.w3.org/2000/svg';
    var MAXERR = 7;
    var list = C.pendu;
    var word = list[(U.now().getDate() + 2) % list.length].toUpperCase();
    var timers = [];
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }

    function s(tag, attrs, parent) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(e);
      return e;
    }
    var errEl = U.el('span', { text: 'Erreurs : 0 / ' + MAXERR });
    container.appendChild(U.el('div', { 'class': 'g-hud', style: 'max-width:320px' }, [errEl]));

    /* le bonhomme se construit à chaque erreur : à 7, il est complet */
    var svg = s('svg', { viewBox: '0 0 200 220', 'class': 'pd-svg' });
    var W = { fill: '#fff', stroke: '#9db8e0', 'stroke-width': 2 };
    var parts = [];
    function part() { var g = s('g', {}, svg); g.style.display = 'none'; parts.push(g); return g; }
    var g1 = part(); s('ellipse', { cx: 100, cy: 205, rx: 75, ry: 11, fill: '#e6efff' }, g1);
    var g2 = part(); s('circle', { cx: 100, cy: 163, r: 40, fill: W.fill, stroke: W.stroke, 'stroke-width': 2 }, g2);
    var g3 = part(); s('circle', { cx: 100, cy: 110, r: 29, fill: W.fill, stroke: W.stroke, 'stroke-width': 2 }, g3);
    var g4 = part(); s('circle', { cx: 100, cy: 66, r: 21, fill: W.fill, stroke: W.stroke, 'stroke-width': 2 }, g4);
    var g5 = part();
    s('rect', { x: 82, y: 30, width: 36, height: 22, fill: '#222' }, g5);
    s('rect', { x: 74, y: 49, width: 52, height: 6, rx: 2, fill: '#222' }, g5);
    s('rect', { x: 82, y: 42, width: 36, height: 5, fill: '#c0283d' }, g5);
    var g6 = part();
    s('line', { x1: 73, y1: 105, x2: 30, y2: 82, stroke: '#6b4423', 'stroke-width': 4, 'stroke-linecap': 'round' }, g6);
    s('line', { x1: 127, y1: 105, x2: 170, y2: 82, stroke: '#6b4423', 'stroke-width': 4, 'stroke-linecap': 'round' }, g6);
    var g7 = part();
    s('circle', { cx: 92, cy: 62, r: 2.5, fill: '#222' }, g7);
    s('circle', { cx: 108, cy: 62, r: 2.5, fill: '#222' }, g7);
    s('polygon', { points: '100,67 118,71 100,74', fill: '#ff8c1a' }, g7);
    s('rect', { x: 78, y: 82, width: 44, height: 8, rx: 3, fill: '#c0283d' }, g7);
    s('circle', { cx: 100, cy: 110, r: 2.5, fill: '#222' }, g7);
    s('circle', { cx: 100, cy: 124, r: 2.5, fill: '#222' }, g7);
    container.appendChild(svg);

    var wordEl = U.el('div', { 'class': 'pd-word' });
    var slots = [];
    word.split('').forEach(function (ch) {
      if (ch === ' ') { wordEl.appendChild(U.el('span', { 'class': 'pd-gap' })); slots.push(null); return; }
      var sp = U.el('span', { 'class': 'pd-letter', text: '' });
      slots.push({ ch: ch, node: sp }); wordEl.appendChild(sp);
    });
    container.appendChild(wordEl);

    var kb = U.el('div', { 'class': 'pd-kb' });
    var keys = {};
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function (ch) {
      var b = U.el('button', { 'class': 'pd-key', type: 'button', text: ch });
      b.addEventListener('click', function () { guess(ch); });
      keys[ch] = b; kb.appendChild(b);
    });
    container.appendChild(kb);

    var wrong = 0, over = false, tried = {};
    function guess(ch) {
      if (over || tried[ch]) return;
      tried[ch] = true;
      var hit = false;
      slots.forEach(function (sl) {
        if (sl && sl.ch === ch) { sl.node.textContent = ch; hit = true; }
      });
      keys[ch].className = 'pd-key ' + (hit ? 'good' : 'bad');
      keys[ch].disabled = true;
      if (!hit) {
        wrong++;
        parts[wrong - 1].style.display = '';
        errEl.textContent = 'Erreurs : ' + wrong + ' / ' + MAXERR;
        if (wrong >= MAXERR) { finish(false); return; }
      }
      var all = slots.every(function (sl) { return !sl || sl.node.textContent; });
      if (all) finish(true);
    }
    function finish(win) {
      over = true;
      if (!win) {
        slots.forEach(function (sl) { if (sl && !sl.node.textContent) { sl.node.textContent = sl.ch; sl.node.className = 'pd-letter miss'; } });
      }
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Bien vu ! 🎉' : 'Le bonhomme est complet… 😅' }));
      later(1100, function () { done(win ? 'win' : 'lose'); });
    }
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[a-zA-Z]$/.test(e.key)) guess(e.key.toUpperCase());
    }
    document.addEventListener('keydown', onKey);
    /* écrit les parties déjà « fixes » : aucune au départ */
    for (var i = 0; i < parts.length; i++) parts[i].style.display = 'none';
    return function () { over = true; document.removeEventListener('keydown', onKey); timers.forEach(clearTimeout); };
  };
})();
