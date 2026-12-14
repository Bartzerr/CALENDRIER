/* Jour 15 : Embouteillage de cœurs (façon « Bus Jam »)
   - En haut : une foule tourne en boucle sur un anneau. Elle est alimentée par une file
     d'attente sombre (couleurs cachées) qui entre par le haut à droite.
   - À la sortie de l'anneau, chaque personnage dont la couleur correspond à un cœur garé
     court monter dedans. Le compteur sous le cœur descend ; plein, il part avec des confettis.
   - En bas : un parking de cœurs fléchés. Touche un cœur dont la voie est libre :
     il sort et vole jusqu'à une place libre.
   - Perdu si toutes les places sont prises et que plus personne ne peut monter. */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[15] = function (container, done) {
    var U = window.Utils;
    var TIME = 150, COLS = 6, ROWS = 7, NHEARTS = 22, CAP = 16, NSLOTS = 5;
    var COLORS = ['#ff1f3d', '#ff3fbf', '#ff8a00', '#ffd400', '#12c95a', '#1f6fff', '#8a2bff', '#18d6e6'];
    var DIRS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
    var ANGLE = { d: 0, l: 90, u: 180, r: -90 };
    var SVGNS = 'http://www.w3.org/2000/svg';
    var timers = [], over = false, raf = 0;
    function later(ms, fn) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function shade(hex, f) {
      var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
      function m(v) { return Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f); }
      return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
    }
    function rgba(hex, a) {
      var n = parseInt(hex.slice(1), 16);
      return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
    }
    function svg(tag, attrs, parent) {
      var e = document.createElementNS(SVGNS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(e);
      return e;
    }

    /* ---------- Cœur en relief ---------- */
    var HEART = 'M0,14 C-4,10 -16,3 -16,-5 C-16,-12 -9,-15.5 -4.5,-14.5 C-2,-14 0,-11.5 0,-9.5 C0,-11.5 2,-14 4.5,-14.5 C9,-15.5 16,-12 16,-5 C16,3 4,10 0,14 Z';
    var uid = 0;
    function heartSVG(color, dir) {
      var id = 'bjh' + (uid++);
      var h = '<svg viewBox="-20 -19 40 42" class="bj-heart-svg" aria-hidden="true">' +
        '<defs><radialGradient id="' + id + '" cx="35%" cy="28%" r="80%">' +
        '<stop offset="0" stop-color="' + shade(color, 0.32) + '"/><stop offset="0.5" stop-color="' + color + '"/>' +
        '<stop offset="1" stop-color="' + shade(color, -0.22) + '"/></radialGradient></defs>' +
        '<ellipse cx="0" cy="18" rx="15" ry="4" fill="rgba(0,0,0,.25)"/>' +
        '<path d="' + HEART + '" transform="translate(0,4)" fill="' + shade(color, -0.5) + '"/>' +
        '<path d="' + HEART + '" fill="url(#' + id + ')" stroke="' + shade(color, -0.45) + '" stroke-width=".8"/>' +
        '<ellipse cx="-7.5" cy="-7.5" rx="5" ry="2.8" transform="rotate(-32 -7.5 -7.5)" fill="rgba(255,255,255,.75)"/>' +
        '<circle cx="-2.2" cy="-10.3" r="1.3" fill="rgba(255,255,255,.8)"/>';
      if (dir) {
        var ar = 'd="M0,-7 L0,6 M-5,1.5 L0,6.5 L5,1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"';
        h += '<g transform="translate(0,-1) rotate(' + ANGLE[dir] + ')">' +
          '<path ' + ar + ' stroke="rgba(0,0,0,.28)" stroke-width="4.6" transform="translate(0,1)"/>' +
          '<path ' + ar + ' stroke="#fff" stroke-width="3.4"/></g>';
      }
      return h + '</svg>';
    }

    /* ---------- Parking toujours faisable ----------
       Un cœur n'est posé que si sa sortie est libre par rapport aux cœurs déjà posés :
       en les sortant dans l'ordre inverse de pose, tout se dégage. */
    function occupied(list, skip) {
      var g = {};
      list.forEach(function (c) { if (c !== skip && !c.gone) g[c.x + ',' + c.y] = c; });
      return g;
    }
    function blocker(c, list) {
      var g = occupied(list, c), d = DIRS[c.dir], x = c.x + d[0], y = c.y + d[1];
      while (x >= 0 && y >= 0 && x < COLS && y < ROWS) {
        if (g[x + ',' + y]) return g[x + ',' + y];
        x += d[0]; y += d[1];
      }
      return null;
    }
    function generate() {
      var best = [];
      for (var attempt = 0; attempt < 200; attempt++) {
        var list = [], tries = 0;
        while (list.length < NHEARTS && tries < 3000) {
          tries++;
          var c = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS), dir: U.pick(['u', 'd', 'l', 'r']) };
          if (occupied(list)[c.x + ',' + c.y] || blocker(c, list)) continue;
          list.push(c);
        }
        if (list.length === NHEARTS) return list;
        if (list.length > best.length) best = list;
      }
      return best;
    }
    var hearts = generate();
    var palette = U.shuffle(COLORS.slice());
    hearts.forEach(function (c, i) { c.order = i; c.color = i < palette.length ? palette[i] : U.pick(COLORS); c.filled = 0; c.coming = 0; });
    /* la foule arrive par blocs de couleur, dans un ordre compatible avec la sortie du parking */
    var removal = hearts.slice().sort(function (a, b) { return b.order - a.order; });
    var incoming = [];
    for (var i = 0; i < removal.length; i += 2) {
      var blocks = [];
      removal.slice(i, i + 2).forEach(function (c) { blocks.push(Array(8).fill(c.color)); blocks.push(Array(8).fill(c.color)); });
      U.shuffle(blocks).forEach(function (b) { incoming = incoming.concat(b); });
    }
    var total = incoming.length;

    /* ---------- Scène du haut ---------- */
    var W = 360, H = 272;
    var stage = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'bj-stage' });
    var defs = svg('defs', {}, stage);
    COLORS.concat(['#2a2f52']).forEach(function (col, k) {
      var g = svg('radialGradient', { id: 'bjp' + k, cx: '35%', cy: '30%', r: '75%' }, defs);
      svg('stop', { offset: '0', 'stop-color': shade(col, 0.4) }, g);
      svg('stop', { offset: '.55', 'stop-color': col }, g);
      svg('stop', { offset: '1', 'stop-color': shade(col, -0.25) }, g);
      var sym = svg('symbol', { id: 'bjm' + k, viewBox: '-7 -12 14 20', overflow: 'visible' }, defs);
      svg('ellipse', { cx: 0, cy: 6.5, rx: 5, ry: 1.6, fill: 'rgba(0,0,0,.28)' }, sym);
      svg('rect', { x: -4.6, y: -4, width: 9.2, height: 10.5, rx: 4.2, fill: 'url(#bjp' + k + ')' }, sym);
      svg('circle', { cx: 0, cy: -7.2, r: 4, fill: 'url(#bjp' + k + ')' }, sym);
      svg('circle', { cx: -1.4, cy: -8.6, r: 1.2, fill: 'rgba(255,255,255,.65)' }, sym);
    });
    var DARK = COLORS.length;
    svg('rect', { x: 0, y: 0, width: W, height: H, rx: 22, fill: '#eef2fa' }, stage);
    /* anneau (sens horaire, départ en bas au centre = sortie) */
    var RING = 'M180,164 L86,164 A50,50 0 0 1 36,114 L36,74 A50,50 0 0 1 86,24 L274,24 A50,50 0 0 1 324,74 L324,114 A50,50 0 0 1 274,164 Z';
    var FEED = 'M346,-20 L346,70 Q346,94 326,94';
    function road(d, w) {
      svg('path', { d: d, fill: 'none', stroke: 'rgba(40,50,90,.18)', 'stroke-width': w + 10, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', transform: 'translate(0,3)' }, stage);
      svg('path', { d: d, fill: 'none', stroke: '#fff', 'stroke-width': w + 8, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, stage);
      svg('path', { d: d, fill: 'none', stroke: '#596079', 'stroke-width': w, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, stage);
    }
    road(FEED, 20);
    road(RING, 34);
    road('M180,160 L180,186', 18);
    svg('rect', { x: 8, y: 184, width: W - 16, height: 82, rx: 18, fill: '#5d6480', stroke: '#fff', 'stroke-width': 4 }, stage);
    var ringPath = svg('path', { d: RING, fill: 'none' }, stage);
    var feedPath = svg('path', { d: FEED, fill: 'none' }, stage);
    var slotLayer = svg('g', {}, stage);
    var crowd = svg('g', {}, stage);
    var flyLayer = svg('g', {}, stage);
    var slots = [], SW = 56, SG = (W - 32 - SW * NSLOTS) / (NSLOTS - 1);
    for (var k = 0; k < NSLOTS; k++) {
      var sx = 16 + k * (SW + SG);
      var rect = svg('rect', { x: sx, y: 192, width: SW, height: 50, rx: 12, fill: 'rgba(255,255,255,.12)', stroke: 'rgba(255,255,255,.35)', 'stroke-width': 1.5, 'stroke-dasharray': '5 4', 'class': 'bj-slotrect' }, slotLayer);
      var g = svg('g', { 'class': 'bj-slotg' }, slotLayer);
      var tagBg = svg('rect', { x: sx + SW / 2 - 15, y: 246, width: 30, height: 15, rx: 7.5, fill: 'transparent' }, slotLayer);
      var tag = svg('text', { x: sx + SW / 2, y: 257.5, 'text-anchor': 'middle', 'class': 'bj-tag' }, slotLayer);
      slots.push({ x: sx + SW / 2, y: 216, rect: rect, g: g, tag: tag, tagBg: tagBg, heart: null });
    }
    var count = U.el('span', { 'class': 'bj-count', text: '0 / ' + total });
    var bar = U.el('i', {});
    var clock = U.el('span', { 'class': 'bj-chip bj-clock', text: '⏱ ' + TIME + 's' });
    container.appendChild(U.el('div', { 'class': 'bj-hud' }, [
      U.el('div', { 'class': 'bj-prog' }, [U.el('span', { 'class': 'bj-prog-lbl', text: 'À bord' }), U.el('div', { 'class': 'bj-bar' }, [bar]), count]),
      clock
    ]));
    var timeLeft = TIME, iv = setInterval(function () {
      if (over) return;
      timeLeft--;
      clock.textContent = '⏱ ' + Math.max(0, timeLeft) + 's';
      if (timeLeft <= 20) clock.classList.add('warn');
      if (timeLeft <= 0) lose('Le temps est écoulé ⏰');
    }, 1000);
    container.appendChild(U.el('div', { 'class': 'bj-top' }, [stage]));
    var msg = U.el('p', { 'class': 'bj-msg' });
    container.appendChild(msg);
    var msgT = 0;
    function flash(t) { msg.textContent = t; msg.classList.add('on'); clearTimeout(msgT); msgT = later(1600, function () { msg.classList.remove('on'); }); }

    /* ---------- Parking ---------- */
    var wrap = U.el('div', { 'class': 'bj-park' });
    var board = U.el('div', { 'class': 'bj-board' });
    board.style.aspectRatio = COLS + ' / ' + ROWS;
    for (var ty = 0; ty < ROWS; ty++) for (var tx = 0; tx < COLS; tx++) {
      var t = U.el('span', { 'class': 'bj-tile' });
      t.style.left = (tx / COLS * 100) + '%'; t.style.top = (ty / ROWS * 100) + '%';
      t.style.width = (100 / COLS) + '%'; t.style.height = (100 / ROWS) + '%';
      board.appendChild(t);
    }
    wrap.appendChild(board);
    container.appendChild(wrap);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Touche un cœur qui a la voie libre devant sa flèche. Les personnages de sa couleur montent dedans !' }));
    hearts.forEach(function (c) {
      var e = U.el('button', { 'class': 'bj-piece', type: 'button', 'aria-label': 'cœur' });
      e.style.left = (c.x / COLS * 100) + '%';
      e.style.top = (c.y / ROWS * 100) + '%';
      e.style.width = (100 / COLS) + '%';
      e.style.height = (100 / ROWS) + '%';
      e.style.setProperty('--glow', rgba(c.color, 0.55));
      e.innerHTML = heartSVG(c.color, c.dir);
      e.addEventListener('click', function () { tap(c); });
      board.appendChild(e);
      c.el = e;
    });

    /* ---------- Anneau qui tourne ---------- */
    var LEN = 0, FLEN = 0, lut = [], flut = [];
    var SP = 7.2, M = 0, ROWS_N = 0, seats = [], offset = 0, lastTs = 0, SPEED = 95; // px / s
    var EXIT_S = 0, ENTRY_S = 0, FSP = 9;
    var feedShown = [];
    function mkPerson(k) {
      var u = svg('use', { width: 16, height: 23, x: -8, y: -14 });
      u.setAttribute('href', '#bjm' + k);
      u.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#bjm' + k);
      return u;
    }
    function setup() {
      LEN = ringPath.getTotalLength(); FLEN = feedPath.getTotalLength();
      for (var s = 0; s <= Math.ceil(LEN) + 1; s++) { var p = ringPath.getPointAtLength(Math.min(s, LEN)); lut.push([p.x, p.y]); }
      for (s = 0; s <= Math.ceil(FLEN); s++) { var q = feedPath.getPointAtLength(Math.min(s, FLEN)); flut.push([q.x, q.y]); }
      ROWS_N = Math.floor(LEN / SP); SP = LEN / ROWS_N; M = ROWS_N * 2;
      var fe = flut[flut.length - 1], best = 1e9;
      lut.forEach(function (p, s) { var d = (p[0] - fe[0]) * (p[0] - fe[0]) + (p[1] - fe[1]) * (p[1] - fe[1]); if (d < best) { best = d; ENTRY_S = s; } });
      for (var j = 0; j < M; j++) {
        var col = (Math.floor(j / 2) % 5 !== 4 && incoming.length > total * 0.5) ? incoming.shift() : null;
        if (!col) { seats.push(null); continue; }
        var el = mkPerson(COLORS.indexOf(col));
        crowd.appendChild(el);
        seats.push({ color: col, el: el });
      }
      renderFeed();
    }
    function pt(s) {
      s = ((s % LEN) + LEN) % LEN;
      var i0 = Math.floor(s), a = lut[i0], b = lut[Math.min(lut.length - 1, i0 + 1)], f = s - i0;
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    /* file sombre : les couleurs restent cachées jusqu'à l'anneau */
    function renderFeed() {
      var n = Math.min(incoming.length, Math.floor(FLEN / FSP));
      while (feedShown.length > n) feedShown.pop().remove();
      while (feedShown.length < n) { var e = mkPerson(DARK); crowd.insertBefore(e, crowd.firstChild); feedShown.push(e); }
      for (var i = 0; i < feedShown.length; i++) {
        var p = flut[Math.max(0, flut.length - 1 - Math.round(i * FSP))];
        feedShown[i].setAttribute('transform', 'translate(' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ')');
      }
    }
    function draw() {
      for (var j = 0; j < M; j++) {
        var p = seats[j];
        if (!p) continue;
        var s = Math.floor(j / 2) * SP + (j % 2 ? SP / 2 : 0) + offset, q = pt(s), a = pt(s + 1);
        var nx = -(a[1] - q[1]), ny = a[0] - q[0], nl = Math.hypot(nx, ny) || 1, wob = (j % 2 ? 6 : -6);
        p.x = q[0] + nx / nl * wob; p.y = q[1] + ny / nl * wob;
        p.el.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ',' + p.y.toFixed(1) + ')');
      }
    }
    var idleSteps = 0;
    function rowAt(sFixed) { return ((Math.round((sFixed - offset) / SP) % ROWS_N) + ROWS_N) % ROWS_N; }
    function onStep() {
      var acted = false;
      var rx = rowAt(EXIT_S);
      [rx * 2, rx * 2 + 1].forEach(function (jx, n) {
        var p = seats[jx];
        if (!p) return;
        var s = slots.filter(function (x) { return x.heart && !x.pending && x.heart.color === p.color && x.heart.filled + x.heart.coming < CAP; })[0];
        if (s) { seats[jx] = null; s.heart.coming++; later(n * 35, function () { board1(p, s); }); acted = true; }
      });
      var re = rowAt(ENTRY_S);
      [re * 2, re * 2 + 1].forEach(function (je) {
        if (seats[je] || !incoming.length) return;
        var col = incoming.shift();
        var el = mkPerson(COLORS.indexOf(col));
        crowd.appendChild(el);
        seats[je] = { color: col, el: el };
        acted = true;
      });
      if (acted) renderFeed();
      idleSteps = acted ? 0 : idleSteps + 1;
      if (idleSteps > ROWS_N + 4) check();
    }
    function frame(ts) {
      if (over) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min(64, ts - lastTs); lastTs = ts;
      var before = Math.floor(offset / SP);
      offset += SPEED * dt / 1000;
      var after = Math.floor(offset / SP);
      for (var n = before; n < after; n++) onStep();
      draw();
      raf = requestAnimationFrame(frame);
    }

    /* ---------- Montée dans un cœur : le personnage court jusqu'à la place ---------- */
    var boarded = 0;
    function board1(p, s) {
      var h = s.heart;
      flyLayer.appendChild(p.el);
      p.el.removeAttribute('transform');
      p.el.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)';
      void p.el.getBoundingClientRect();
      p.el.style.transition = 'transform .17s linear';
      var steps = [[180, 182], [s.x, s.y]], k = 0;
      (function next() {
        if (k >= steps.length) {
          p.el.remove();
          h.coming--; h.filled++; boarded++;
          if (s.heart === h) renderSlot(s);
          updateHud();
          if (h.filled >= CAP) depart(s, h);
          return;
        }
        var t = steps[k++];
        p.el.style.transform = 'translate(' + t[0] + 'px,' + t[1] + 'px)' + (k === 2 ? ' scale(.6)' : '');
        later(175, next);
      })();
    }
    function updateHud() {
      count.textContent = boarded + ' / ' + total;
      bar.style.width = (boarded / total * 100) + '%';
    }
    function renderSlot(s) {
      while (s.g.firstChild) s.g.firstChild.remove();
      var h = s.heart;
      s.rect.setAttribute('stroke-dasharray', h ? '' : '5 4');
      s.rect.setAttribute('stroke', h ? '#fff' : 'rgba(255,255,255,.35)');
      if (!h || s.pending) { s.tag.textContent = ''; s.tagBg.setAttribute('fill', 'transparent'); return; }
      var fo = svg('foreignObject', { x: s.x - 22, y: 194, width: 44, height: 44 }, s.g);
      fo.innerHTML = '<div xmlns="http://www.w3.org/1999/xhtml" class="bj-slot-heart">' + heartSVG(h.color) + '</div>';
      s.tag.textContent = String(CAP - h.filled);
      s.tagBg.setAttribute('fill', h.color);
    }
    function depart(s, h) {
      later(150, function () {
        s.g.classList.add('go');
        var r = stage.getBoundingClientRect();
        try { U.confetti({ count: 45, x: (r.left + s.x / W * r.width) / window.innerWidth, y: (r.top + s.y / H * r.height) / window.innerHeight, spread: 0.5, power: 0.7 }); } catch (e) {}
        later(520, function () {
          if (s.heart === h) s.heart = null;
          s.g.classList.remove('go');
          renderSlot(s);
          s.rect.classList.remove('free'); void s.rect.getBoundingClientRect(); s.rect.classList.add('free');
          if (boarded >= total) win();
        });
      });
    }

    /* ---------- Cœurs du parking ---------- */
    function tap(c) {
      if (over || c.gone) return;
      c.el.classList.remove('jelly'); void c.el.offsetWidth; c.el.classList.add('jelly');
      var b = blocker(c, hearts);
      if (b) {
        c.el.classList.remove('bump'); void c.el.offsetWidth; c.el.classList.add('bump');
        b.el.classList.remove('hit'); void b.el.offsetWidth; b.el.classList.add('hit');
        return;
      }
      var slot = slots.filter(function (s) { return !s.heart; })[0];
      if (!slot) { flash('Plus de place ! Attends qu\'un cœur parte 💨'); return; }
      c.gone = true;
      slot.heart = c; slot.pending = true;
      var d = DIRS[c.dir];
      var from = c.el.getBoundingClientRect();
      /* il démarre dans le sens de sa flèche… */
      c.el.classList.add('leave');
      c.el.style.transform = 'translate(' + (d[0] * 70) + '%,' + (d[1] * 70) + '%)';
      c.el.style.opacity = '0';
      /* …puis vole jusqu'à sa place */
      var r = stage.getBoundingClientRect(), sc = r.width / W;
      var tx = r.left + (slot.x - 22) * sc, ty = r.top + 194 * sc, size = 44 * sc;
      var fly = U.el('div', { 'class': 'bj-fly' });
      fly.innerHTML = heartSVG(c.color);
      var sx0 = from.left + d[0] * from.width * 0.7, sy0 = from.top + d[1] * from.height * 0.7;
      fly.style.left = sx0 + 'px'; fly.style.top = sy0 + 'px';
      fly.style.width = from.width + 'px'; fly.style.height = from.height + 'px';
      document.body.appendChild(fly);
      void fly.offsetWidth;
      fly.style.transform = 'translate(' + (tx - sx0) + 'px,' + (ty - sy0) + 'px) scale(' + (size / from.width) + ')';
      later(560, function () {
        fly.remove(); c.el.remove();
        slot.pending = false;
        renderSlot(slot);
        slot.g.classList.remove('pop'); void slot.g.getBoundingClientRect(); slot.g.classList.add('pop');
        idleSteps = 0;
      });
    }

    function check() {
      if (over) return;
      if (slots.some(function (s) { return !s.heart || s.pending || s.heart.coming; })) return;
      lose('Embouteillage ! Plus personne ne peut monter 🚦');
    }
    function lose(t) {
      if (over) return;
      over = true; cancelAnimationFrame(raf); clearInterval(iv);
      container.appendChild(U.el('p', { 'class': 'g-end', text: t }));
      done('lose');
    }
    function win() {
      if (over) return;
      over = true; cancelAnimationFrame(raf); clearInterval(iv);
      container.appendChild(U.el('p', { 'class': 'g-end', text: 'Tout le monde est monté ! 💞' }));
      done('win');
    }

    later(30, function () { setup(); updateHud(); slots.forEach(renderSlot); raf = requestAnimationFrame(frame); });
    return function () {
      over = true; cancelAnimationFrame(raf); clearInterval(iv); timers.forEach(clearTimeout);
      Array.prototype.forEach.call(document.querySelectorAll('.bj-fly'), function (e) { e.remove(); });
    };
  };
})();
