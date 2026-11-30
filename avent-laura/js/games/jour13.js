/* Jour 13 : Taper sur les lutins qui sortent des cheminées (15 lutins en 35 s) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[13] = function (container, done) {
    var U = window.Utils;
    var TARGET = 15, TIME = 35, N = 6;
    var timers = [], iv = 0, over = false, score = 0, timeLeft = TIME;
    function later(ms, fn) { var t = setTimeout(fn, ms); timers.push(t); return t; }

    var sc = U.el('span', { text: '🧝 0 / ' + TARGET });
    var tm = U.el('span', { text: '⏱ ' + TIME + 's' });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [sc, tm]));
    var board = U.el('div', { 'class': 'ln-board' });
    var holes = [];
    for (var i = 0; i < N; i++) {
      var elf = U.el('div', { 'class': 'ln-elf', text: '🧝' });
      var hole = U.el('div', { 'class': 'ln-hole' }, [elf]);
      var cell = U.el('div', { 'class': 'ln-cell' }, [hole, U.el('div', { 'class': 'ln-chim' })]);
      var h = { elf: elf, up: false, timer: 0 };
      holes.push(h);
      board.appendChild(cell);
      (function (hh) { elf.addEventListener('click', function () { whack(hh); }); })(h);
    }
    container.appendChild(board);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Tape vite sur les lutins avant qu\'ils se cachent !' }));

    function whack(h) {
      if (over || !h.up) return;
      clearTimeout(h.timer);
      h.up = false; score++;
      sc.textContent = '🧝 ' + score + ' / ' + TARGET;
      h.elf.className = 'ln-elf hit';
      later(260, function () { h.elf.className = 'ln-elf'; });
      if (score >= TARGET) end(true);
    }
    function elapsed() { return TIME - timeLeft; }
    function popUp() {
      if (over) return;
      var free = holes.filter(function (h) { return !h.up; });
      if (free.length) {
        var h = U.pick(free);
        h.up = true; h.elf.className = 'ln-elf up';
        h.timer = later(Math.max(650, 1150 - elapsed() * 12), function () {
          h.up = false; h.elf.className = 'ln-elf';
        });
      }
      later(Math.max(420, 800 - elapsed() * 9), popUp);
    }
    function end(win) {
      if (over) return;
      over = true; clearInterval(iv);
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Tous les lutins attrapés ! 🎉' : 'Les lutins se sont enfuis ⏰' }));
      done(win ? 'win' : 'lose');
    }
    iv = setInterval(function () {
      if (over) return;
      timeLeft--;
      tm.textContent = '⏱ ' + Math.max(0, timeLeft) + 's';
      if (timeLeft <= 0) end(score >= TARGET);
    }, 1000);
    later(600, popUp);
    return function () { over = true; clearInterval(iv); timers.forEach(clearTimeout); };
  };
})();
