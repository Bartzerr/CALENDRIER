/* Jour 4 : Simon avec les lumières du sapin (7 manches, 3 vies) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[4] = function (container, done) {
    var U = window.Utils;
    var NS = 'http://www.w3.org/2000/svg';
    var TARGET = 7, LIVES = 3;
    var timers = [];
    function later(ms, fn) { var t = setTimeout(fn, ms); timers.push(t); return t; }

    function s(tag, attrs, parent) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) if (attrs.hasOwnProperty(k)) e.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(e);
      return e;
    }
    var roundEl = U.el('span', { text: 'Manche 1 / ' + TARGET });
    var livesEl = U.el('span', { text: '❤️❤️❤️' });
    var status = U.el('p', { 'class': 'sm-status', text: 'Regarde bien…' });
    container.appendChild(U.el('div', { 'class': 'g-hud', style: 'max-width:300px' }, [roundEl, livesEl]));
    container.appendChild(status);

    var svg = s('svg', { viewBox: '0 0 260 300', 'class': 'sm-svg' });
    s('polygon', { points: '130,10 20,170 240,170', fill: '#1b6b43' }, svg);
    s('polygon', { points: '130,80 5,250 255,250', fill: '#17593a' }, svg);
    s('rect', { x: 112, y: 250, width: 36, height: 40, fill: '#5b3a1e' }, svg);
    s('polygon', { points: '130,0 135,12 148,12 138,20 142,33 130,25 118,33 122,20 112,12 125,12', fill: '#ffd93d' }, svg);
    var COL = ['#ff4d6d', '#ffd23f', '#4aa3df', '#58d68d'];
    var POS = [[130, 105], [78, 178], [182, 178], [130, 232]];
    var bulbs = [];
    for (var i = 0; i < 4; i++) {
      var g = s('circle', { cx: POS[i][0], cy: POS[i][1], r: 26, fill: COL[i], 'class': 'sm-bulb', 'data-i': i }, svg);
      bulbs.push(g);
      (function (n) {
        g.addEventListener('click', function () { press(n); });
      })(i);
    }
    container.appendChild(svg);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Répète la suite de lumières' }));

    var seq = [], pos = 0, lives = LIVES, canPlay = false, over = false;

    function light(n, ms) {
      bulbs[n].setAttribute('class', 'sm-bulb lit');
      later(ms || 420, function () { bulbs[n].setAttribute('class', 'sm-bulb'); });
    }
    function playSeq() {
      canPlay = false; pos = 0;
      status.textContent = 'Regarde bien…';
      var delay = 700;
      for (var i = 0; i < seq.length; i++) {
        (function (n, d) { later(d, function () { light(n, 420); }); })(seq[i], delay + i * 650);
      }
      later(delay + seq.length * 650, function () { canPlay = true; status.textContent = 'À toi ! 👆'; });
    }
    function nextRound() {
      seq.push(Math.floor(Math.random() * 4));
      roundEl.textContent = 'Manche ' + seq.length + ' / ' + TARGET;
      playSeq();
    }
    function press(n) {
      if (!canPlay || over) return;
      light(n, 250);
      if (n === seq[pos]) {
        pos++;
        if (pos === seq.length) {
          canPlay = false;
          if (seq.length >= TARGET) { finish(true); return; }
          status.textContent = 'Bravo ! ✨';
          later(900, nextRound);
        }
      } else {
        canPlay = false;
        lives--;
        var h = '';
        for (var k = 0; k < lives; k++) h += '❤️';
        livesEl.textContent = h || '💔';
        if (lives <= 0) { finish(false); return; }
        status.textContent = 'Oups ! On regarde encore une fois…';
        later(1100, playSeq);
      }
    }
    function finish(win) {
      over = true;
      status.textContent = win ? 'Le sapin brille grâce à toi ! 🎉' : 'Le sapin s\'est endormi… 😴';
      later(300, function () { done(win ? 'win' : 'lose'); });
    }

    later(500, nextRound);
    return function () { over = true; timers.forEach(clearTimeout); };
  };
})();
