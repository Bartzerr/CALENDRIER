/* Jour 19 : Labyrinthe — mène le bonhomme de neige jusqu'au cadeau (90 s). Glisse ou utilise les flèches. */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[19] = function (container, done) {
    var U = window.Utils;
    var NS = 'http://www.w3.org/2000/svg', CW = 9, CH = 11, S = 30, TIME = 90;
    var over = false, timeLeft = TIME, iv = 0;

    /* génération (parcours en profondeur) : walls[y][x] = {n,e,s,w} */
    var walls = [], seen = [];
    for (var y = 0; y < CH; y++) { walls.push([]); seen.push([]); for (var x = 0; x < CW; x++) { walls[y].push({ n: 1, e: 1, s: 1, w: 1 }); seen[y].push(false); } }
    var stack = [[0, 0]]; seen[0][0] = true;
    var MOV = { n: [0, -1, 's'], s: [0, 1, 'n'], e: [1, 0, 'w'], w: [-1, 0, 'e'] };
    while (stack.length) {
      var cur = stack[stack.length - 1];
      var opts = Object.keys(MOV).filter(function (k) {
        var nx = cur[0] + MOV[k][0], ny = cur[1] + MOV[k][1];
        return nx >= 0 && ny >= 0 && nx < CW && ny < CH && !seen[ny][nx];
      });
      if (!opts.length) { stack.pop(); continue; }
      var k = U.pick(opts), m = MOV[k], nx = cur[0] + m[0], ny = cur[1] + m[1];
      walls[cur[1]][cur[0]][k] = 0; walls[ny][nx][m[2]] = 0;
      seen[ny][nx] = true; stack.push([nx, ny]);
    }

    function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var q in a) e.setAttribute(q, a[q]); if (p) p.appendChild(e); return e; }
    var svg = el('svg', { viewBox: '-4 -4 ' + (CW * S + 8) + ' ' + (CH * S + 8), 'class': 'mz-svg' });
    el('rect', { x: -4, y: -4, width: CW * S + 8, height: CH * S + 8, rx: 12, fill: '#e9f1ff' }, svg);
    var d = '';
    for (y = 0; y < CH; y++) for (x = 0; x < CW; x++) {
      var w = walls[y][x], X = x * S, Y = y * S;
      if (w.n) d += 'M' + X + ',' + Y + 'h' + S;
      if (w.w) d += 'M' + X + ',' + Y + 'v' + S;
      if (y === CH - 1 && w.s) d += 'M' + X + ',' + (Y + S) + 'h' + S;
      if (x === CW - 1 && w.e) d += 'M' + (X + S) + ',' + Y + 'v' + S;
    }
    el('path', { d: d, stroke: '#14215a', 'stroke-width': 4, 'stroke-linecap': 'round', fill: 'none' }, svg);
    var trail = el('polyline', { points: S / 2 + ',' + S / 2, fill: 'none', stroke: 'rgba(230,57,70,.35)', 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    var goal = el('text', { x: (CW - 0.5) * S, y: (CH - 0.5) * S + 8, 'text-anchor': 'middle', 'font-size': 22 }, svg); goal.textContent = '🎁';
    var me = el('text', { x: S / 2, y: S / 2 + 8, 'text-anchor': 'middle', 'font-size': 22, 'class': 'mz-me' }, svg); me.textContent = '⛄';
    var pos = [0, 0], pts = [[S / 2, S / 2]];

    var tm = U.el('span', { text: '⏱ ' + TIME + 's' });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [U.el('span', { text: '⛄ → 🎁' }), tm]));
    container.appendChild(svg);
    var pad = U.el('div', { 'class': 'mz-pad' });
    [['n', '⬆️'], ['w', '⬅️'], ['s', '⬇️'], ['e', '➡️']].forEach(function (b) {
      var btn = U.el('button', { 'class': 'mz-btn mz-' + b[0], type: 'button', text: b[1] });
      btn.addEventListener('click', function () { go(b[0]); });
      pad.appendChild(btn);
    });
    container.appendChild(pad);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Glisse ton doigt sur le labyrinthe : le bonhomme avance jusqu\'au prochain carrefour.' }));

    /* avance jusqu'au prochain carrefour ou mur, plus agréable sur téléphone */
    function go(k) {
      if (over) return;
      var moved = false;
      for (var guard = 0; guard < 30; guard++) {
        var w = walls[pos[1]][pos[0]];
        if (w[k]) break;
        pos = [pos[0] + MOV[k][0], pos[1] + MOV[k][1]];
        pts.push([pos[0] * S + S / 2, pos[1] * S + S / 2]);
        moved = true;
        if (pos[0] === CW - 1 && pos[1] === CH - 1) break;
        var back = MOV[k][2], c = walls[pos[1]][pos[0]];
        var outs = ['n', 's', 'e', 'w'].filter(function (q) { return !c[q] && q !== back; });
        if (outs.length !== 1) break;
        k = outs[0];
      }
      if (!moved) { svg.classList.remove('bump'); void svg.getBoundingClientRect(); svg.classList.add('bump'); return; }
      me.setAttribute('x', pos[0] * S + S / 2); me.setAttribute('y', pos[1] * S + S / 2 + 8);
      trail.setAttribute('points', pts.map(function (p) { return p.join(','); }).join(' '));
      if (pos[0] === CW - 1 && pos[1] === CH - 1) end(true);
    }
    var start = null;
    function down(e) { start = [e.clientX, e.clientY]; }
    function up(e) {
      if (!start) return;
      var dx = e.clientX - start[0], dy = e.clientY - start[1]; start = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n'));
    }
    svg.addEventListener('pointerdown', down);
    svg.addEventListener('pointerup', up);
    function key(e) {
      var m = { ArrowUp: 'n', ArrowDown: 's', ArrowLeft: 'w', ArrowRight: 'e' }[e.key];
      if (m) { e.preventDefault(); go(m); }
    }
    document.addEventListener('keydown', key);

    function end(win) {
      if (over) return;
      over = true; clearInterval(iv);
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Le cadeau est trouvé ! 🎁' : 'Le bonhomme s\'est perdu dans la neige ⛄' }));
      done(win ? 'win' : 'lose');
    }
    iv = setInterval(function () {
      if (over) return;
      timeLeft--; tm.textContent = '⏱ ' + Math.max(0, timeLeft) + 's';
      if (timeLeft <= 0) end(false);
    }, 1000);
    return function () { over = true; clearInterval(iv); document.removeEventListener('keydown', key); };
  };
})();
