/* Sapin SVG : arbre, guirlandes clignotantes, étoile et 24 cases (boules, cadeaux, étoiles). */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';

  function s(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) { if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]); }
    if (parent) parent.appendChild(e);
    return e;
  }

  var TIERS = [
    { ay: 60, by: 190, hw: 80 },
    { ay: 130, by: 320, hw: 115 },
    { ay: 210, by: 460, hw: 150 }
  ];
  function hw(y) {
    var m = 0;
    for (var i = 0; i < TIERS.length; i++) {
      var t = TIERS[i];
      if (y >= t.ay && y <= t.by) m = Math.max(m, t.hw * (y - t.ay) / (t.by - t.ay));
    }
    return m;
  }

  var PAL = [
    { f: '#c0283d', t: '#ffffff' }, { f: '#f4c95d', t: '#5a2a00' }, { f: '#4aa3df', t: '#ffffff' },
    { f: '#8e5bd6', t: '#ffffff' }, { f: '#ec5f9e', t: '#ffffff' }, { f: '#58c27d', t: '#04331a' },
    { f: '#f6ead0', t: '#7a1626' }
  ];
  var BULBS = ['#ff5d73', '#ffd166', '#6ec6ff', '#9bf6a1', '#ffffff'];

  /* lignes : [y, nombre, espacement, rayon max] = 24 cases */
  var ROWS = [[112, 2, 34, 14], [160, 3, 46, 16], [214, 3, 36, 14], [262, 4, 42, 16],
              [312, 4, 52, 17], [362, 4, 50, 17], [418, 4, 62, 18]];
  /* quel jour dans quel emplacement (mélangé, fixe) */
  var ORDER = [7, 19, 3, 14, 22, 11, 1, 17, 24, 5, 9, 16, 13, 21, 2, 8, 18, 4, 23, 10, 15, 6, 20, 12];

  function starPts(cx, cy, R, r) {
    var p = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R;
      p.push((cx + Math.cos(a) * rad).toFixed(1) + ',' + (cy + Math.sin(a) * rad).toFixed(1));
    }
    return p.join(' ');
  }

  var nodes = {};

  function ornament(parent, day, slot) {
    var kinds = ['ball', 'gift', 'star'];
    var kind = kinds[(day + Math.floor(day / 4)) % 3];
    var pal = PAL[(day * 3 + 1) % PAL.length];
    var r = Math.min([14, 17, 15, 18][day % 4], slot.rmax);

    var g = s('g', { 'class': 'orn', transform: 'translate(' + slot.x + ',' + slot.y + ')',
      'data-day': day, role: 'button', 'aria-label': 'Jour ' + day, tabindex: '0' }, parent);
    var halo = s('circle', { 'class': 'halo', r: r + 7, fill: 'none', stroke: '#ffd93d', 'stroke-width': 2.5 }, g);
    var sh = s('g', { 'class': 'shape' }, g);
    var fs = r, ty = 0;

    if (kind === 'ball') {
      s('rect', { x: -3, y: -r - 5, width: 6, height: 6, rx: 1, fill: '#e0a93a' }, sh);
      s('circle', { r: r, fill: pal.f }, sh);
      s('ellipse', { cx: -r * 0.35, cy: -r * 0.4, rx: r * 0.25, ry: r * 0.15, fill: '#fff', 'fill-opacity': 0.35 }, sh);
      fs = r * 1.05;
    } else if (kind === 'gift') {
      s('rect', { x: -r, y: -r * 0.55, width: r * 2, height: r * 1.5, rx: 2, fill: pal.f }, sh);
      s('rect', { x: -r, y: -r * 0.55, width: r * 2, height: r * 0.4, fill: pal.t, 'fill-opacity': 0.85 }, sh);
      s('circle', { cx: -r * 0.28, cy: -r * 0.75, r: r * 0.3, fill: 'none', stroke: pal.t, 'stroke-width': 2 }, sh);
      s('circle', { cx: r * 0.28, cy: -r * 0.75, r: r * 0.3, fill: 'none', stroke: pal.t, 'stroke-width': 2 }, sh);
      fs = r * 0.95; ty = r * 0.4;
    } else {
      s('polygon', { points: starPts(0, 1, r * 1.12, r * 0.52), fill: pal.f, stroke: '#fff', 'stroke-opacity': 0.5, 'stroke-width': 1 }, sh);
      fs = r * 0.85; ty = 2;
    }

    var txt = s('text', { x: 0, y: ty, dy: '.35em', 'text-anchor': 'middle', 'font-size': fs,
      'font-weight': 700, 'font-family': 'Quicksand, sans-serif', fill: pal.t, 'class': 'num' }, sh);
    txt.textContent = day;

    var badge = s('g', { 'class': 'badge', transform: 'translate(' + (r * 0.75) + ',' + (-r * 0.75) + ')' }, g);
    s('circle', { r: 6.5, fill: '#3fb36b', stroke: '#fff', 'stroke-width': 1.2 }, badge);
    s('path', { d: 'M-2.8 0.2 L-0.8 2.4 L3 -2', fill: 'none', stroke: '#fff', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, badge);

    s('circle', { r: r + 4, fill: '#000', 'fill-opacity': 0, 'class': 'hit' }, g);
    nodes[day] = g;
  }

  function build(svg, onTap) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    nodes = {};

    var defs = s('defs', {}, svg);
    var gt = s('linearGradient', { id: 'gTree', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    s('stop', { offset: '0', 'stop-color': '#238552' }, gt);
    s('stop', { offset: '1', 'stop-color': '#0e4a2c' }, gt);
    var gk = s('linearGradient', { id: 'gTrunk', x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    s('stop', { offset: '0', 'stop-color': '#5b3a1e' }, gk);
    s('stop', { offset: '1', 'stop-color': '#3a2410' }, gk);
    var gg = s('radialGradient', { id: 'gGlow' }, defs);
    s('stop', { offset: '0', 'stop-color': '#fff3b0', 'stop-opacity': 0.9 }, gg);
    s('stop', { offset: '1', 'stop-color': '#fff3b0', 'stop-opacity': 0 }, gg);

    /* sol enneigé + tronc */
    s('ellipse', { cx: 180, cy: 505, rx: 155, ry: 14, fill: '#e6efff', 'fill-opacity': 0.9 }, svg);
    s('rect', { x: 164, y: 455, width: 32, height: 48, rx: 3, fill: 'url(#gTrunk)' }, svg);

    /* étages (du bas vers le haut) */
    for (var i = TIERS.length - 1; i >= 0; i--) {
      var t = TIERS[i];
      s('polygon', { points: '180,' + t.ay + ' ' + (180 - t.hw) + ',' + t.by + ' ' + (180 + t.hw) + ',' + t.by,
        fill: 'url(#gTree)', stroke: '#0a3a22', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, svg);
      s('polygon', { points: '180,' + t.ay + ' ' + (180 + t.hw) + ',' + t.by + ' 180,' + t.by,
        fill: '#000', 'fill-opacity': 0.16 }, svg);
      s('ellipse', { cx: 180, cy: t.by, rx: t.hw, ry: 5, fill: '#e6efff', 'fill-opacity': 0.8 }, svg);
    }

    /* guirlandes clignotantes */
    var arcs = [[135, 14], [188, 20], [240, 20], [290, 22], [345, 22], [398, 24], [447, 20]];
    var bi = 0;
    for (var a = 0; a < arcs.length; a++) {
      var y0 = arcs[a][0], dip = arcs[a][1], h = hw(y0) - 9;
      if (h < 12) continue;
      var x0 = 180 - h, x1 = 180 + h, cy = y0 + dip * 2;
      s('path', { d: 'M' + x0 + ',' + y0 + ' Q180,' + cy + ' ' + x1 + ',' + y0, fill: 'none',
        stroke: '#e9c46a', 'stroke-width': 1.4, 'stroke-opacity': 0.8 }, svg);
      var steps = 7;
      for (var k = 0; k <= steps; k++) {
        var u = k / steps, v = 1 - u;
        var bx = v * v * x0 + 2 * v * u * 180 + u * u * x1;
        var by = v * v * y0 + 2 * v * u * cy + u * u * y0;
        s('circle', { cx: bx.toFixed(1), cy: (by + 2).toFixed(1), r: 3.2, fill: BULBS[bi % BULBS.length],
          'class': 'bulb b' + (bi % 3 + 1) }, svg);
        bi++;
      }
    }

    /* étoile du sommet */
    s('circle', { cx: 180, cy: 52, r: 40, fill: 'url(#gGlow)', 'class': 'star-glow' }, svg);
    s('polygon', { points: starPts(180, 52, 22, 9.5), fill: '#ffd93d', stroke: '#e0a93a',
      'stroke-width': 1.5, 'stroke-linejoin': 'round' }, svg);

    /* les 24 cases */
    var n = 0;
    for (var r = 0; r < ROWS.length; r++) {
      var row = ROWS[r];
      for (var j = 0; j < row[1]; j++) {
        var slot = { x: 180 + (j - (row[1] - 1) / 2) * row[2], y: row[0] + (j % 2 ? 4 : 0), rmax: row[3] };
        ornament(svg, ORDER[n], slot);
        n++;
      }
    }

    function handle(e) {
      var t = e.target;
      while (t && t !== svg) {
        if (t.getAttribute && t.getAttribute('data-day')) { onTap(+t.getAttribute('data-day')); return true; }
        t = t.parentNode;
      }
      return false;
    }
    svg.addEventListener('click', handle);
    svg.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { if (handle(e)) e.preventDefault(); }
    });
  }

  function refresh(stateFn) {
    for (var d = 1; d <= 24; d++) {
      if (nodes[d]) nodes[d].setAttribute('class', 'orn ' + stateFn(d));
    }
  }
  function shake(d) {
    var g = nodes[d];
    if (!g) return;
    var c = g.getAttribute('class').replace(' shake', '');
    g.setAttribute('class', c);
    void g.getBoundingClientRect();
    g.setAttribute('class', c + ' shake');
    setTimeout(function () { g.setAttribute('class', g.getAttribute('class').replace(' shake', '')); }, 600);
  }

  window.Tree = { build: build, refresh: refresh, shake: shake };
})();
