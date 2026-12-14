/* Jour 21 : Photo mystère — la photo se dévoile petit à petit, devine où elle a été prise (2 essais) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[21] = function (container, done) {
    var U = window.Utils, C = window.CONFIG;
    var Q = C.devinePhoto || { question: 'Où cette photo a-t-elle été prise ?', bonne: 'Budapest', fausses: ['Prague', 'Vienne', 'Séville'] };
    var G = 4, over = false, lives = 2, iv = 0;

    var lv = U.el('span', { text: '❤️❤️' }), info = U.el('span', { text: '🧩 16 cases' });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [info, lv]));
    var frame = U.el('div', { 'class': 'pm-frame' });
    var img = U.el('img', { src: C.photos.photo3, alt: '' });
    frame.appendChild(img);
    var tiles = [];
    for (var i = 0; i < G * G; i++) {
      var t = U.el('div', { 'class': 'pm-tile', text: '❄' });
      t.style.left = (i % G) * (100 / G) + '%'; t.style.top = Math.floor(i / G) * (100 / G) + '%';
      t.style.width = t.style.height = (100 / G) + '%';
      frame.appendChild(t); tiles.push(t);
    }
    container.appendChild(frame);
    container.appendChild(U.el('p', { 'class': 'q-text pm-q', text: Q.question }));
    var box = U.el('div', { 'class': 'q-answers pm-answers' });
    U.shuffle([Q.bonne].concat(Q.fausses)).forEach(function (a) {
      var b = U.el('button', { 'class': 'q-answer', type: 'button', text: a });
      b.addEventListener('click', function () { choose(b, a); });
      box.appendChild(b);
    });
    container.appendChild(box);

    var order = U.shuffle(tiles.slice()), left = order.length;
    function uncover() {
      if (over || !order.length) return;
      order.pop().classList.add('off');
      left--; info.textContent = '🧩 ' + left + ' case' + (left > 1 ? 's' : '');
    }
    iv = setInterval(uncover, 1100);
    setTimeout(uncover, 300);

    function choose(b, a) {
      if (over || b.disabled) return;
      if (a === Q.bonne) {
        b.className = 'q-answer good';
        tiles.forEach(function (t) { t.classList.add('off'); });
        var r = b.getBoundingClientRect();
        U.confetti({ count: 60, spread: 2.6, power: 0.7, x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight });
        end(true);
      } else {
        b.className = 'q-answer bad'; b.disabled = true;
        lives--; lv.textContent = '❤️'.repeat(lives) + '🤍'.repeat(2 - lives);
        if (lives <= 0) {
          Array.prototype.forEach.call(box.children, function (x) { if (x.textContent === Q.bonne) x.className = 'q-answer good'; });
          tiles.forEach(function (t) { t.classList.add('off'); });
          end(false);
        }
      }
    }
    function end(win) {
      if (over) return;
      over = true; clearInterval(iv);
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Bien vu ! C\'était ' + Q.bonne + ' 💛' : 'C\'était ' + Q.bonne + ', notre premier voyage ✈️' }));
      setTimeout(function () { done(win ? 'win' : 'lose'); }, 900);
    }
    return function () { over = true; clearInterval(iv); };
  };
})();
