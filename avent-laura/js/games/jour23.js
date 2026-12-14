/* Jour 23 : Coloriage du sapin — pas de perdant, c'est un moment pour souffler */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[23] = function (container, done) {
    var U = window.Utils;
    var NS = 'http://www.w3.org/2000/svg', MIN = 8, over = false, colored = {};
    var PAL = ['#e63946', '#ff7eb6', '#f4c95d', '#ff9f1c', '#2ec4b6', '#1f7a4a', '#4d96ff', '#9b5de5', '#7a4a2a', '#ffffff'];
    var color = PAL[0];

    function el(tag, a, p) { var e = document.createElementNS(NS, tag); for (var q in a) e.setAttribute(q, a[q]); if (p) p.appendChild(e); return e; }
    var svg = el('svg', { viewBox: '0 0 300 330', 'class': 'co-svg' });
    el('rect', { x: 0, y: 0, width: 300, height: 330, rx: 16, fill: '#fdfaf2' }, svg);
    var shapes = [
      ['polygon', { points: '150,22 158,40 178,42 163,55 167,75 150,65 133,75 137,55 122,42 142,40' }],
      ['polygon', { points: '150,60 95,135 205,135' }],
      ['polygon', { points: '150,100 78,185 222,185' }],
      ['polygon', { points: '150,145 60,240 240,240' }],
      ['rect', { x: 134, y: 240, width: 32, height: 36 }],
      ['circle', { cx: 150, cy: 100, r: 9 }], ['circle', { cx: 122, cy: 128, r: 9 }], ['circle', { cx: 178, cy: 126, r: 9 }],
      ['circle', { cx: 108, cy: 176, r: 9 }], ['circle', { cx: 150, cy: 166, r: 9 }], ['circle', { cx: 192, cy: 178, r: 9 }],
      ['circle', { cx: 92, cy: 230, r: 9 }], ['circle', { cx: 130, cy: 220, r: 9 }], ['circle', { cx: 172, cy: 224, r: 9 }], ['circle', { cx: 210, cy: 230, r: 9 }],
      ['rect', { x: 52, y: 262, width: 54, height: 44, rx: 4 }], ['rect', { x: 52, y: 254, width: 54, height: 12, rx: 3 }],
      ['rect', { x: 196, y: 268, width: 50, height: 38, rx: 4 }], ['rect', { x: 196, y: 260, width: 50, height: 12, rx: 3 }]
    ];
    shapes.forEach(function (s, k) {
      var a = s[1]; a.fill = '#ffffff'; a.stroke = '#2a2f52'; a['stroke-width'] = 2.5; a['stroke-linejoin'] = 'round'; a['class'] = 'co-part';
      var e = el(s[0], a, svg);
      e.addEventListener('click', function () {
        if (over) return;
        e.setAttribute('fill', color);
        e.classList.remove('pop'); void e.getBoundingClientRect(); e.classList.add('pop');
        colored[k] = 1;
        var n = Object.keys(colored).length;
        cnt.textContent = '🎨 ' + n + ' / ' + shapes.length;
        if (n >= MIN) fin.disabled = false;
      });
    });
    var cnt = U.el('span', { text: '🎨 0 / ' + shapes.length });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [cnt, U.el('span', { text: 'Pas de chrono 😌' })]));
    container.appendChild(svg);
    var pal = U.el('div', { 'class': 'co-pal' });
    PAL.forEach(function (c, i) {
      var b = U.el('button', { 'class': 'co-sw' + (i === 0 ? ' on' : ''), type: 'button', 'aria-label': 'couleur' });
      b.style.background = c;
      b.addEventListener('click', function () {
        color = c;
        Array.prototype.forEach.call(pal.children, function (x) { x.classList.remove('on'); });
        b.classList.add('on');
      });
      pal.appendChild(b);
    });
    container.appendChild(pal);
    var fin = U.el('button', { 'class': 'btn', type: 'button', text: 'J\'ai fini mon sapin ✨' });
    fin.disabled = true;
    fin.addEventListener('click', function () {
      if (over) return;
      over = true; fin.disabled = true;
      var r = svg.getBoundingClientRect();
      U.confetti({ count: 120, spread: 3, power: 0.9, x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 3) / window.innerHeight });
      container.appendChild(U.el('p', { 'class': 'g-end', text: 'Le plus beau sapin du monde 🎄' }));
      done('win');
    });
    container.appendChild(fin);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Choisis une couleur puis touche une zone. Colorie au moins ' + MIN + ' zones.' }));
    return function () { over = true; };
  };
})();
