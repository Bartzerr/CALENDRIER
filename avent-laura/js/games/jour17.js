/* Jour 17 : Les 7 différences entre deux sapins (5 erreurs max, 120 s) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[17] = function (container, done) {
    var U = window.Utils;
    var NS = 'http://www.w3.org/2000/svg', TIME = 120, MAXERR = 5, N = 7;
    var over = false, timeLeft = TIME, iv = 0, found = 0, errors = 0;
    var PAL = ['#e63946', '#f4c95d', '#4d96ff', '#c77dff', '#2ec4b6', '#ff7eb6'];

    /* la scène : chaque objet a un centre (pour toucher) et un dessin */
    var objs = [
      { t: 'star', x: 150, y: 26, c: '#f4c95d' }, { t: 'moon', x: 40, y: 32 },
      { t: 'flake', x: 260, y: 30 }, { t: 'flake', x: 248, y: 92 }, { t: 'flake', x: 30, y: 110 }, { t: 'flake', x: 275, y: 150 },
      { t: 'gift', x: 100, y: 196, c: '#e63946' }, { t: 'gift', x: 200, y: 198, c: '#4d96ff' }, { t: 'gift', x: 236, y: 202, c: '#c77dff' }
    ];
    [[150, 62], [128, 84], [172, 86], [112, 118], [150, 112], [190, 120], [100, 154], [138, 150], [176, 156], [204, 150]].forEach(function (p, i) {
      objs.push({ t: 'ball', x: p[0], y: p[1], c: PAL[i % PAL.length] });
    });
    var diffIdx = U.shuffle(objs.map(function (o, i) { return i; })).slice(0, N);
    var diffs = diffIdx.map(function (i) {
      var o = objs[i], kind = (o.t === 'ball' || o.t === 'gift' || o.t === 'star') && Math.random() < 0.7 ? 'color' : 'gone';
      var alt = kind === 'color' ? U.pick(PAL.filter(function (c) { return c !== o.c; }).concat(o.t === 'star' ? ['#ffffff'] : [])) : null;
      return { i: i, kind: kind, alt: alt, found: false };
    });

    function el(tag, a, parent) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (parent) parent.appendChild(e); return e; }
    function draw(variant) {
      var s = el('svg', { viewBox: '0 0 300 230', 'class': 'df-svg' });
      el('rect', { x: 0, y: 0, width: 300, height: 230, rx: 14, fill: '#14215a' }, s);
      el('rect', { x: 0, y: 205, width: 300, height: 25, fill: '#e9f1ff' }, s);
      el('rect', { x: 140, y: 176, width: 20, height: 30, fill: '#7a4a2a' }, s);
      el('polygon', { points: '150,40 95,110 205,110', fill: '#1f7a4a' }, s);
      el('polygon', { points: '150,70 80,150 220,150', fill: '#1b6b41' }, s);
      el('polygon', { points: '150,105 68,185 232,185', fill: '#175d38' }, s);
      objs.forEach(function (o, i) {
        var d = null;
        if (variant) diffs.forEach(function (x) { if (x.i === i) d = x; });
        if (d && d.kind === 'gone') return;
        var c = d && d.alt ? d.alt : o.c;
        if (o.t === 'ball') el('circle', { cx: o.x, cy: o.y, r: 7, fill: c, stroke: 'rgba(255,255,255,.5)', 'stroke-width': 1 }, s);
        else if (o.t === 'star') el('polygon', { points: '150,12 155,22 166,23 158,30 160,41 150,35 140,41 142,30 134,23 145,22', fill: c || '#f4c95d' }, s);
        else if (o.t === 'moon') { el('circle', { cx: o.x, cy: o.y, r: 14, fill: '#fdf3dc' }, s); el('circle', { cx: o.x + 7, cy: o.y - 4, r: 12, fill: '#14215a' }, s); }
        else if (o.t === 'flake') { var t = el('text', { x: o.x, y: o.y + 6, 'text-anchor': 'middle', 'font-size': 16, fill: '#fff' }, s); t.textContent = '❄'; }
        else if (o.t === 'gift') { el('rect', { x: o.x - 14, y: o.y - 12, width: 28, height: 22, rx: 3, fill: c }, s); el('rect', { x: o.x - 3, y: o.y - 12, width: 6, height: 22, fill: '#f4c95d' }, s); }
      });
      var marks = el('g', {}, s);
      return { svg: s, marks: marks };
    }
    var A = draw(false), B = draw(true);
    var sc = U.el('span', { text: '🔎 0 / ' + N }), er = U.el('span', { text: '❤️'.repeat(MAXERR) }), tm = U.el('span', { text: '⏱ ' + TIME + 's' });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [sc, er, tm]));
    container.appendChild(U.el('div', { 'class': 'df-wrap' }, [A.svg, B.svg]));
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Touche les différences sur l\'une ou l\'autre image.' }));

    function onTap(svgEl, e) {
      if (over) return;
      var p = svgEl.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
      var q = p.matrixTransform(svgEl.getScreenCTM().inverse());
      var hit = null;
      diffs.forEach(function (d) {
        var o = objs[d.i];
        if (!d.found && Math.hypot(q.x - o.x, q.y - o.y) < 20) hit = d;
      });
      if (hit) {
        hit.found = true; found++;
        var o = objs[hit.i];
        [A, B].forEach(function (X) { el('circle', { cx: o.x, cy: o.y, r: 17, fill: 'none', stroke: '#9bf6a1', 'stroke-width': 3, 'class': 'df-ok' }, X.marks); });
        sc.textContent = '🔎 ' + found + ' / ' + N;
        if (found >= N) end(true);
      } else {
        errors++;
        er.textContent = '❤️'.repeat(Math.max(0, MAXERR - errors)) + '🤍'.repeat(Math.min(MAXERR, errors));
        var x = el('text', { x: q.x, y: q.y + 6, 'text-anchor': 'middle', 'font-size': 18, 'class': 'df-ko' }, svgEl === A.svg ? A.marks : B.marks);
        x.textContent = '✖';
        setTimeout(function () { x.remove(); }, 600);
        if (errors >= MAXERR) end(false);
      }
    }
    A.svg.addEventListener('click', function (e) { onTap(A.svg, e); });
    B.svg.addEventListener('click', function (e) { onTap(B.svg, e); });

    function end(win) {
      if (over) return;
      over = true; clearInterval(iv);
      if (!win) diffs.forEach(function (d) { if (!d.found) { var o = objs[d.i]; el('circle', { cx: o.x, cy: o.y, r: 17, fill: 'none', stroke: '#ff8a9a', 'stroke-width': 3 }, B.marks); } });
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Œil de lynx ! Les 7 trouvées 🦉' : 'Il en restait quelques-unes… (en rose) 🙈' }));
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
