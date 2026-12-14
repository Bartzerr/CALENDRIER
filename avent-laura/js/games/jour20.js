/* Jour 20 : Relie les points dans l'ordre pour dessiner un cœur (3 erreurs max, 60 s) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[20] = function (container, done) {
    var U = window.Utils;
    var NS = 'http://www.w3.org/2000/svg', N = 20, TIME = 60, MAXERR = 3;
    var over = false, timeLeft = TIME, iv = 0, next = 1, errors = 0;

    /* points du cœur (courbe classique), numérotés dans l'ordre, départ en bas */
    /* courbe échantillonnée finement, puis points répartis à distance égale le long du tracé */
    var dense = [], L = [0], K = 600;
    for (var i = 0; i <= K; i++) {
      var t = Math.PI + i / K * Math.PI * 2;
      var x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      dense.push([150 + x * 8.2, 128 - y * 8.2]);
      if (i) L.push(L[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]));
    }
    var pts = [], j = 0;
    for (i = 0; i < N; i++) {
      var target = i / N * L[K];
      while (j < K && L[j + 1] < target) j++;
      pts.push(dense[j]);
    }
    function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var q in a) e.setAttribute(q, a[q]); if (p) p.appendChild(e); return e; }
    var svg = el('svg', { viewBox: '0 0 300 270', 'class': 'cd-svg' });
    var fill = el('polygon', { points: pts.map(function (p) { return p.join(','); }).join(' '), fill: '#e63946', opacity: 0, 'class': 'cd-fill' }, svg);
    var line = el('polyline', { points: '', fill: 'none', stroke: '#f4c95d', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
    var dots = pts.map(function (p, k) {
      var g = el('g', { 'class': 'cd-dot' }, svg);
      el('circle', { cx: p[0], cy: p[1], r: 15, fill: 'transparent' }, g);
      var c = el('circle', { cx: p[0], cy: p[1], r: 6, fill: '#fdf3dc' }, g);
      var lb = el('text', { x: p[0] + (p[0] < 150 ? -12 : 12), y: p[1] - 9, 'text-anchor': 'middle', 'font-size': 11, fill: '#fdf3dc', 'font-weight': 700 }, g);
      lb.textContent = k + 1;
      g.addEventListener('click', function () { tap(k + 1, c); });
      return c;
    });
    var tm = U.el('span', { text: '⏱ ' + TIME + 's' }), er = U.el('span', { text: '❤️'.repeat(MAXERR) }), sc = U.el('span', { text: '• 0 / ' + N });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [sc, er, tm]));
    container.appendChild(svg);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Touche les points de 1 à ' + N + ', dans l\'ordre.' }));
    var linePts = [];

    function tap(n, c) {
      if (over) return;
      if (n === next) {
        c.setAttribute('fill', '#f4c95d'); c.setAttribute('r', 7);
        linePts.push(pts[n - 1].join(','));
        line.setAttribute('points', linePts.join(' '));
        sc.textContent = '• ' + n + ' / ' + N;
        next++;
        if (next > N) {
          linePts.push(pts[0].join(','));
          line.setAttribute('points', linePts.join(' '));
          fill.setAttribute('opacity', 1);
          var r = svg.getBoundingClientRect();
          U.confetti({ count: 80, spread: 2.6, power: 0.8, x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight });
          end(true);
        }
      } else if (n > next) {
        errors++;
        er.textContent = '❤️'.repeat(Math.max(0, MAXERR - errors)) + '🤍'.repeat(Math.min(MAXERR, errors));
        c.classList.remove('no'); void c.getBoundingClientRect(); c.classList.add('no');
        if (errors >= MAXERR) end(false);
      }
    }
    function end(win) {
      if (over) return;
      over = true; clearInterval(iv);
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Un cœur, rien que pour toi ❤️' : 'Le dessin restera un secret… 🙈' }));
      done(win ? 'win' : 'lose');
    }
    iv = setInterval(function () {
      if (over) return;
      timeLeft--; tm.textContent = '⏱ ' + Math.max(0, timeLeft) + 's';
      if (timeLeft <= 0) end(false);
    }, 1000);
    return function () { over = true; clearInterval(iv); };
  };
})();
