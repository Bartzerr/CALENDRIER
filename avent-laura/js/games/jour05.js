/* Jour 5 : Motus (première lettre donnée, 6 essais, clavier AZERTY, mot choisi dans la liste selon le jour) */
(function () {
  'use strict';
  window.Jeux = window.Jeux || {};
  window.Jeux[5] = function (container, done) {
    var U = window.Utils, C = window.CONFIG;
    var list = C.wordle;
    var word = list[U.now().getDate() % list.length].toUpperCase();
    var ROWS = 6, COLS = word.length;
    var timers = [];
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }

    var msg = U.el('p', { 'class': 'wd-msg', text: 'Mot de ' + COLS + ' lettres, qui commence par ' + word.charAt(0) });
    var gridEl = U.el('div', { 'class': 'wd-grid' });
    var cells = [], rowEls = [];
    for (var r = 0; r < ROWS; r++) {
      var row = U.el('div', { 'class': 'wd-row' });
      cells[r] = [];
      for (var c = 0; c < COLS; c++) {
        var cell = U.el('div', { 'class': 'wd-cell' });
        cells[r].push(cell); row.appendChild(cell);
      }
      rowEls.push(row); gridEl.appendChild(row);
    }
    container.appendChild(msg);
    container.appendChild(gridEl);

    var kb = U.el('div', { 'class': 'wd-kb' });
    var LAYOUT = ['AZERTYUIOP', 'QSDFGHJKLM', '↵WXCVBN⌫'];
    var keyEls = {};
    LAYOUT.forEach(function (line) {
      var kr = U.el('div', { 'class': 'wd-krow' });
      line.split('').forEach(function (ch) {
        var b = U.el('button', { 'class': 'wd-key' + (ch === '↵' || ch === '⌫' ? ' wide' : ''), type: 'button', text: ch });
        b.addEventListener('click', function () { input(ch); });
        keyEls[ch] = b; kr.appendChild(b);
      });
      kb.appendChild(kr);
    });
    container.appendChild(kb);

    var FIRST = word.charAt(0), cur = FIRST, row = 0, over = false, busy = false, keyState = {};

    function render() {
      for (var c = 0; c < COLS; c++) {
        cells[row][c].textContent = cur.charAt(c);
        cells[row][c].className = 'wd-cell' + (c === 0 ? ' given' : (cur.charAt(c) ? ' filled' : ''));
      }
    }
    function input(ch) {
      if (over || busy) return;
      if (ch === '⌫') { if (cur.length > 1) cur = cur.slice(0, -1); render(); return; }
      if (ch === '↵') { submit(); return; }
      if (cur.length < COLS) { cur += ch; render(); }
    }
    function evaluate(g) {
      var res = [], count = {}, i;
      for (i = 0; i < COLS; i++) { res[i] = 'absent'; count[word[i]] = (count[word[i]] || 0) + 1; }
      for (i = 0; i < COLS; i++) if (g[i] === word[i]) { res[i] = 'correct'; count[g[i]]--; }
      for (i = 0; i < COLS; i++) {
        if (res[i] === 'correct') continue;
        if (count[g[i]] > 0) { res[i] = 'present'; count[g[i]]--; }
      }
      return res;
    }
    function submit() {
      if (cur.length < COLS) {
        msg.textContent = 'Il manque des lettres !';
        rowEls[row].className = 'wd-row shake';
        later(500, function () { rowEls[row].className = 'wd-row'; });
        return;
      }
      busy = true;
      var g = cur, res = evaluate(g), r = row;
      for (var i = 0; i < COLS; i++) {
        (function (i) {
          later(i * 260, function () { cells[r][i].className = 'wd-cell ' + res[i]; });
        })(i);
      }
      later(COLS * 260 + 100, function () {
        var rank = { absent: 1, present: 2, correct: 3 };
        for (var i = 0; i < COLS; i++) {
          var ch = g[i];
          if (!keyState[ch] || rank[res[i]] > rank[keyState[ch]]) keyState[ch] = res[i];
          if (keyEls[ch]) keyEls[ch].className = 'wd-key ' + keyState[ch];
        }
        if (g === word) { finish(true); return; }
        if (row + 1 >= ROWS) { finish(false); return; }
        row++; cur = FIRST; render();
        msg.textContent = 'Essai ' + (row + 1) + ' / ' + ROWS;
        busy = false;
      });
    }
    function finish(win) {
      over = true;
      msg.textContent = win ? 'Trouvé ! 🎉' : 'C\'était « ' + word + ' » 😅';
      later(900, function () { done(win ? 'win' : 'lose'); });
    }
    function onKey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key;
      if (k === 'Enter') input('↵');
      else if (k === 'Backspace') input('⌫');
      else if (/^[a-zA-Z]$/.test(k)) input(k.toUpperCase());
    }
    render();
    document.addEventListener('keydown', onKey);
    return function () { over = true; document.removeEventListener('keydown', onKey); timers.forEach(clearTimeout); };
  };
})();
