/* Utilitaires partagés : dates (mode test inclus), DOM, confettis. Pas de dépendance. */
(function () {
  'use strict';
  var C = window.CONFIG;

  /* ---------- Mode test : ?test=12 ou ?test=all ---------- */
  var testMode = null;
  var m = location.search.match(/[?&]test=([^&]*)/);
  if (m) {
    if (m[1] === 'all') testMode = 'all';
    else {
      var tn = parseInt(m[1], 10);
      if (tn >= 1 && tn <= 24) testMode = tn;
    }
  }

  function parseISO(s) {
    var p = s.split('-');
    return { y: +p[0], m: +p[1], d: +p[2] };
  }
  function dayUTC(d) {
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  }
  /* « Maintenant » : date du téléphone, ou date simulée en mode test */
  function now() {
    if (testMode === 'all') return new Date(C.annee, 11, 24, 12);
    if (typeof testMode === 'number') {
      var s = parseISO(C.debutAvent);
      return new Date(s.y, s.m - 1, s.d + testMode - 1, 12);
    }
    return new Date();
  }
  /* Nombre de jours entre une date ISO (YYYY-MM-DD) et une date JS */
  function daysBetween(iso, date) {
    var p = parseISO(iso);
    return Math.round((dayUTC(date) - Date.UTC(p.y, p.m - 1, p.d)) / 864e5);
  }

  /* ---------- Petits helpers ---------- */
  function el(tag, props, kids) {
    var e = document.createElement(tag);
    if (props) {
      for (var k in props) {
        if (!props.hasOwnProperty(k)) continue;
        if (k === 'class') e.className = props[k];
        else if (k === 'text') e.textContent = props[k];
        else if (k === 'html') e.innerHTML = props[k];
        else if (k.indexOf('on') === 0) e.addEventListener(k.slice(2), props[k]);
        else e.setAttribute(k, props[k]);
      }
    }
    if (kids) {
      for (var i = 0; i < kids.length; i++) {
        var c = kids[i];
        if (c == null) continue;
        e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      }
    }
    return e;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ---------- Confettis (un seul canvas partagé) ---------- */
  var COLORS = ['#f4c95d', '#ffd93d', '#c0283d', '#ff5d73', '#ffffff', '#6ec6ff', '#9bf6a1', '#ec5f9e'];
  var cv = null, cx = null, parts = [], raf = 0, lastT = 0;

  function confetti(o) {
    o = o || {};
    if (!cv) {
      cv = document.createElement('canvas');
      cv.className = 'confetti-canvas';
      cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cv);
      cx = cv.getContext('2d');
    }
    var W = window.innerWidth, H = window.innerHeight;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    var n = o.count || 90;
    var ox = (o.x == null ? 0.5 : o.x) * W;
    var oy = (o.y == null ? 0.45 : o.y) * H;
    var spread = o.spread || 2.4, power = o.power || 1;
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (Math.random() - 0.5) * spread;
      var sp = (220 + Math.random() * 420) * power;
      parts.push({
        x: ox, y: oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        w: 5 + Math.random() * 6, h: 3 + Math.random() * 5,
        r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 12,
        c: COLORS[i % COLORS.length], t: 0, life: 1.8 + Math.random() * 1.2
      });
    }
    if (!raf) { lastT = 0; raf = requestAnimationFrame(step); }
  }
  function step(t) {
    var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0.016;
    lastT = t;
    cx.clearRect(0, 0, cv.width, cv.height);
    var alive = [];
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.t += dt;
      p.vy += 700 * dt;
      p.vx -= p.vx * 1.5 * dt;
      p.vy -= p.vy * 0.8 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      if (p.t > p.life || p.y > cv.height + 30) continue;
      var rest = p.life - p.t;
      cx.save();
      cx.globalAlpha = rest < 0.5 ? rest / 0.5 : 1;
      cx.translate(p.x, p.y);
      cx.rotate(p.r);
      cx.fillStyle = p.c;
      cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cx.restore();
      alive.push(p);
    }
    parts = alive;
    if (parts.length) raf = requestAnimationFrame(step);
    else { raf = 0; cx.clearRect(0, 0, cv.width, cv.height); }
  }

  window.Utils = {
    testMode: testMode,
    parseISO: parseISO, dayUTC: dayUTC, now: now, daysBetween: daysBetween,
    el: el, shuffle: shuffle, pick: pick, rand: rand, confetti: confetti
  };
})();
