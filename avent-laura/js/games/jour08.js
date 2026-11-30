/* Jour 8 : Quiz couple (10 questions, victoire à partir de 7/10, confettis à chaque bonne réponse) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[8] = function (container, done) {
    var U = window.Utils, C = window.CONFIG;
    var timers = [];
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
    var seuil = C.quizSeuil || 7;

    /* prépare les questions (la question « jours » est calculée) */
    var list = C.quiz.map(function (q) {
      if (q.jours) {
        var n = U.daysBetween(C.coupleDepuis, U.now());
        return {
          q: q.q, bonne: n + ' jours',
          fausses: C.ecartsJours.map(function (e) { return Math.max(1, n + e) + ' jours'; })
        };
      }
      return { q: q.q, bonne: q.bonne, fausses: q.fausses };
    });

    var i = 0, score = 0, locked = false;
    var root = U.el('div', { 'class': 'quiz' });
    container.appendChild(root);

    function render() {
      root.innerHTML = '';
      locked = false;
      var q = list[i];
      root.appendChild(U.el('div', { 'class': 'q-bar' }, [U.el('i', { style: 'width:' + (i / list.length * 100) + '%' })]));
      root.appendChild(U.el('div', { 'class': 'q-meta' }, [
        U.el('span', { text: 'Question ' + (i + 1) + ' / ' + list.length }),
        U.el('span', { text: '⭐ ' + score })
      ]));
      root.appendChild(U.el('p', { 'class': 'q-text', text: q.q }));
      var box = U.el('div', { 'class': 'q-answers' });
      var answers = U.shuffle([q.bonne].concat(q.fausses));
      answers.forEach(function (a) {
        var b = U.el('button', { 'class': 'q-answer', type: 'button', text: a });
        b.addEventListener('click', function () { choose(b, a, q, box); });
        box.appendChild(b);
      });
      root.appendChild(box);
    }

    function choose(btn, a, q, box) {
      if (locked) return;
      locked = true;
      var ok = (a === q.bonne);
      var buttons = box.getElementsByTagName('button');
      if (ok) {
        score++;
        btn.className = 'q-answer good';
        var r = btn.getBoundingClientRect();
        U.confetti({ count: 45, spread: 2.6, power: 0.7,
          x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight });
      } else {
        btn.className = 'q-answer bad';
        for (var k = 0; k < buttons.length; k++) {
          if (buttons[k].textContent === q.bonne) buttons[k].className = 'q-answer good';
        }
      }
      later(ok ? 1000 : 1500, next);
    }

    function next() {
      i++;
      if (i < list.length) { render(); return; }
      var win = score >= seuil;
      root.innerHTML = '';
      root.appendChild(U.el('div', { 'class': 'q-end' }, [
        U.el('p', { 'class': 'q-score', text: score + ' / ' + list.length }),
        U.el('p', { text: win ? 'Tu nous connais par cœur ! 💛' : 'Il t\'en fallait ' + seuil + '… mais on t\'aime quand même 😘' })
      ]));
      later(1800, function () { done(win ? 'win' : 'lose'); });
    }

    render();
    return function () { timers.forEach(clearTimeout); };
  };
})();
