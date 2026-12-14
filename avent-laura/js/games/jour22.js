/* Jour 22 : Plus ou moins — devine les chiffres de notre histoire (3 sur 4 pour gagner) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[22] = function (container, done) {
    var U = window.Utils, C = window.CONFIG;
    var items = (C.plusOuMoins || []).map(function (p) {
      var v = p.valeur === 'auto' ? U.daysBetween(C.coupleDepuis, U.now()) : +p.valeur;
      var max = Math.max(p.max || 100, v + 10);
      return { label: p.label, v: v, max: max, tries: Math.ceil(Math.log(max) / Math.log(2)) + 1 };
    });
    var NEED = Math.max(1, items.length - 1);
    var i = 0, score = 0, over = false, left = 0, input = '', timers = [];

    var root = U.el('div', { 'class': 'pm2' });
    container.appendChild(root);
    var head = U.el('div', { 'class': 'q-meta' }), q = U.el('p', { 'class': 'q-text' });
    var range = U.el('p', { 'class': 'pm2-range' });
    var screen = U.el('div', { 'class': 'pm2-screen' }), hint = U.el('p', { 'class': 'pm2-hint' });
    var dots = U.el('div', { 'class': 'pm2-dots' });
    var pad = U.el('div', { 'class': 'pm2-pad' });
    root.appendChild(U.el('div', { 'class': 'q-bar' }, [U.el('i', {})]));
    [head, q, range, screen, hint, dots, pad].forEach(function (e) { root.appendChild(e); });
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'OK'].forEach(function (k) {
      var b = U.el('button', { 'class': 'pm2-key' + (k === 'OK' ? ' ok' : ''), type: 'button', text: k });
      b.addEventListener('click', function () { press(k); });
      pad.appendChild(b);
    });

    var lock = false;
    function render() {
      var it = items[i];
      left = it.tries; input = '';
      root.querySelector('.q-bar i').style.width = (i / items.length * 100) + '%';
      head.innerHTML = '';
      head.appendChild(U.el('span', { text: 'Chiffre ' + (i + 1) + ' / ' + items.length }));
      head.appendChild(U.el('span', { text: '⭐ ' + score }));
      q.textContent = it.label;
      range.textContent = 'Entre 0 et ' + it.max;
      hint.textContent = ''; hint.className = 'pm2-hint';
      draw();
    }
    function draw() {
      screen.textContent = input || '?';
      dots.textContent = '🎯'.repeat(Math.max(0, left)) + '·'.repeat(Math.max(0, items[i].tries - Math.max(0, left)));
    }
    function press(k) {
      if (over || lock) return;
      if (k === '⌫') { input = input.slice(0, -1); draw(); return; }
      if (k === 'OK') { if (input) guess(+input); return; }
      if (input.length < 4) { input = (input === '0' ? '' : input) + k; draw(); }
    }
    function guess(n) {
      var it = items[i];
      left--;
      if (n === it.v) {
        score++;
        hint.textContent = 'Bravo, c\'est ' + it.v + ' ! 🎉'; hint.className = 'pm2-hint good';
        var r = screen.getBoundingClientRect();
        U.confetti({ count: 50, spread: 2.4, power: 0.7, x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight });
        return nextItem(1100);
      }
      hint.textContent = n < it.v ? 'C\'est plus ⬆️' : 'C\'est moins ⬇️';
      hint.className = 'pm2-hint'; void hint.offsetWidth; hint.className = 'pm2-hint pop';
      input = ''; draw();
      if (left <= 0) { hint.textContent = 'C\'était ' + it.v + ' 😉'; hint.className = 'pm2-hint bad'; nextItem(1500); }
    }
    function nextItem(ms) {
      if (lock) return; lock = true;
      timers.push(setTimeout(function () {
        lock = false;
        i++;
        if (i < items.length) { render(); return; }
        over = true;
        var win = score >= NEED;
        root.innerHTML = '';
        root.appendChild(U.el('div', { 'class': 'q-end' }, [
          U.el('p', { 'class': 'q-score', text: score + ' / ' + items.length }),
          U.el('p', { text: win ? 'Tu connais notre histoire par cœur 💛' : 'Il en fallait ' + NEED + '… mais les chiffres, c\'est pas l\'essentiel 😘' })
        ]));
        timers.push(setTimeout(function () { done(win ? 'win' : 'lose'); }, 1500));
      }, ms));
    }
    render();
    return function () { over = true; timers.forEach(clearTimeout); };
  };
})();
