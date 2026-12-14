/* Jour 18 : Objets cachés — retrouve 6 objets de notre histoire dans le bazar de Noël (75 s) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[18] = function (container, done) {
    var U = window.Utils;
    var TIME = 75, over = false, timeLeft = TIME, iv = 0, found = 0;
    var TARGETS = U.shuffle([
      { e: '🥊', n: 'les gants de boxe' }, { e: '⚡', n: 'l\'éclair de Harry' }, { e: '🦉', n: 'la chouette' },
      { e: '🍹', n: 'le cocktail du Mamba' }, { e: '🗝️', n: 'la clé' }, { e: '🪄', n: 'la baguette' },
      { e: '📿', n: 'le bracelet' }, { e: '😴', n: 'la marmotte' }
    ]).slice(0, 6);
    var CLUTTER = ['🎄', '⭐', '🎁', '🔔', '❄️', '🍪', '🕯️', '🎀', '☃️', '🦌', '🍬', '🧣', '🎅', '🌟', '🍭', '🧤', '🎶', '☕', '🧦', '🍫', '🎉', '🌲', '🛷', '🥨'];

    var tm = U.el('span', { text: '⏱ ' + TIME + 's' }), sc = U.el('span', { text: '🔎 0 / 6' });
    container.appendChild(U.el('div', { 'class': 'g-hud' }, [sc, tm]));
    var list = U.el('div', { 'class': 'hd-list' });
    TARGETS.forEach(function (t) { t.chip = U.el('span', { 'class': 'hd-chip', text: t.e + ' ' + t.n }); list.appendChild(t.chip); });
    container.appendChild(list);
    var scene = U.el('div', { 'class': 'hd-scene' });
    container.appendChild(scene);
    container.appendChild(U.el('p', { 'class': 'g-tip', text: 'Touche les objets de la liste quand tu les repères.' }));

    /* place les éléments sur une grille 7 × 9 avec un peu de désordre */
    var cellsX = 7, cellsY = 9, cells = [];
    for (var y = 0; y < cellsY; y++) for (var x = 0; x < cellsX; x++) cells.push([x, y]);
    cells = U.shuffle(cells);
    var items = TARGETS.map(function (t) { return { e: t.e, t: t }; });
    while (items.length < cells.length) items.push({ e: U.pick(CLUTTER) });
    items = U.shuffle(items);
    items.forEach(function (it, i) {
      var c = cells[i];
      var b = U.el('button', { 'class': 'hd-item', type: 'button', text: it.e });
      b.style.left = ((c[0] + 0.15 + Math.random() * 0.7) / cellsX * 100) + '%';
      b.style.top = ((c[1] + 0.15 + Math.random() * 0.7) / cellsY * 100) + '%';
      b.style.fontSize = (20 + Math.random() * 10).toFixed(0) + 'px';
      b.style.transform = 'translate(-50%,-50%) rotate(' + Math.round(Math.random() * 60 - 30) + 'deg)';
      b.addEventListener('click', function () { tap(it, b); });
      scene.appendChild(b);
    });

    function tap(it, b) {
      if (over) return;
      if (it.t && !it.t.found) {
        it.t.found = true; found++;
        b.classList.add('ok'); it.t.chip.classList.add('ok');
        sc.textContent = '🔎 ' + found + ' / 6';
        var r = b.getBoundingClientRect();
        U.confetti({ count: 30, spread: 2, power: 0.5, x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight });
        if (found >= 6) end(true);
      } else if (!it.t) {
        b.classList.remove('no'); void b.offsetWidth; b.classList.add('no');
      }
    }
    function end(win) {
      if (over) return;
      over = true; clearInterval(iv);
      if (!win) TARGETS.forEach(function (t) { if (!t.found) t.chip.classList.add('miss'); });
      container.appendChild(U.el('p', { 'class': 'g-end', text: win ? 'Tout trouvé, détective ! 🕵️‍♀️' : 'Certains objets se cachaient trop bien 🙈' }));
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
