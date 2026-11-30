/* Logique principale : dates, sauvegarde, fenêtre de jeu, phrases du jour, musique. */
(function () {
  'use strict';
  var C = window.CONFIG, PH = window.PHRASES || [], U = window.Utils;
  function $(id) { return document.getElementById(id); }

  /* ---------- Sauvegarde (séparée en mode test) ---------- */
  var testMode = U.testMode;
  var KEY = 'avent-laura-' + C.annee + (testMode ? '-test' : '');
  var mem = {};
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) mem = JSON.parse(raw) || {};
  } catch (e) { mem = {}; }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* ignoré */ }
  }
  /* Ma collection : cadeaux déjà reçus (sauvegarde séparée) */
  var GKEY = KEY + '-cadeaux';
  var got = {};
  try {
    var graw = localStorage.getItem(GKEY);
    if (graw) got = JSON.parse(graw) || {};
  } catch (e) { got = {}; }
  function saveGot() {
    try { localStorage.setItem(GKEY, JSON.stringify(got)); } catch (e) { /* ignoré */ }
  }
  function countGot() {
    var c = 0;
    for (var i = 1; i <= 24; i++) if (got[i]) c++;
    return c;
  }

  /* ---------- Cadeaux et énigmes (data/cadeaux.js) ---------- */
  var CAD = window.CADEAUX || [];
  var MYSTERE = 'Celui-là, c\'est un cadeau mystère. Aucun indice aujourd\'hui, tu devras attendre ce soir.';
  function cadeauOf(n) {
    for (var i = 0; i < CAD.length; i++) if (+CAD[i].jour === n) return CAD[i];
    return null;
  }
  function enigmeOf(n) {
    var c = cadeauOf(n);
    var e = (c && c.enigme) ? String(c.enigme).trim() : '';
    if (e === 'ENIGME_A_ECRIRE') return MYSTERE;
    return e || PH[n - 1] || '';
  }

  /* ---------- Dates ---------- */
  var currentDay = 0;  // dernier jour débloqué (0 à 24)
  var today = 0;       // jour à mettre en avant (0 si aucun)
  var idx = 0;         // jour de l'avent d'aujourd'hui (peut être <1 ou >24)
  function computeDays() {
    idx = U.daysBetween(C.debutAvent, U.now()) + 1;
    currentDay = Math.max(0, Math.min(24, idx));
    today = (idx >= 1 && idx <= 24) ? idx : 0;
    /* jours ouverts en avance (ex. le cadeau du 1 offert le 30 novembre) */
    var early = C.ouverturesAnticipees || {};
    for (var k in early) {
      if (!early.hasOwnProperty(k)) continue;
      var d = parseInt(k, 10);
      if (d >= 1 && d <= 24 && d > currentDay && U.daysBetween(early[k], U.now()) >= 0) {
        currentDay = d;
        if (d > today) today = d;
      }
    }
    if (testMode === 'all') { currentDay = 24; today = 0; }
  }
  function stateOf(n) {
    if (n > currentDay) return 'locked';
    if (mem[n]) return 'done';
    if (n === today) return 'today';
    return 'avail';
  }
  function renderCountdown() {
    var p = U.parseISO(C.dateNoel);
    var diff = Math.round((Date.UTC(p.y, p.m - 1, p.d) - U.dayUTC(U.now())) / 864e5);
    var html;
    if (diff > 1) html = 'Plus que <b>' + diff + '</b> jours avant Noël';
    else if (diff === 1) html = 'Plus qu\'<b>un</b> jour avant Noël, c\'est demain !';
    else if (diff === 0) html = 'Joyeux Noël, ' + C.prenom + ' ❤️';
    else html = 'Joyeux Noël, ' + C.prenom + ' ❤️';
    $('compteur').innerHTML = html;
  }
  function refreshAll() {
    computeDays();
    renderCountdown();
    Tree.refresh(stateOf);
    $('coll-count').textContent = '(' + countGot() + '/24)';
  }

  /* ---------- Toast ---------- */
  var toastT = 0;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.className = 'toast show';
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.className = 'toast'; }, 4000);
  }
  function lockedMsg(n) {
    var r = n - idx;
    var quand = r <= 1 ? 'demain' : 'dans ' + r + ' jours';
    return U.pick(C.messagesVerrouille).replace(/\{n\}/g, n).replace(/\{quand\}/g, quand);
  }

  /* ---------- Fenêtre de jeu ---------- */
  var modal = $('modal'), body = $('m-body'), skipBtn = $('m-skip');
  var activeDay = 0, gameToken = 0, cleanup = null, timers = [], skipArmed = 0;

  function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }
  function stopGame() {
    if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { /* ignoré */ } }
    cleanup = null;
  }
  function openModal(n) {
    activeDay = n;
    $('m-day').textContent = 'Jour ' + n;
    $('m-title').textContent = C.jeux[n - 1].titre;
    modal.hidden = false;
    document.body.className = 'lock';
    Snow.stop();
    body.scrollTop = 0;
  }
  function closeModal() {
    gameToken++;
    stopGame();
    clearTimers();
    clearTimeout(skipArmed);
    modal.hidden = true;
    document.body.className = '';
    body.innerHTML = '';
    activeDay = 0;
    Snow.start();
    refreshAll();
  }

  function openDay(n) {
    if (n > currentDay) {
      Tree.shake(n);
      toast(lockedMsg(n));
      return;
    }
    openModal(n);
    if (mem[n]) showReveal(n, mem[n].r, true);
    else startGame(n);
  }

  function loadGame(n, cb) {
    if (window.Jeux && window.Jeux[n]) { cb(true); return; }
    var sc = document.createElement('script');
    sc.src = 'js/games/jour' + (n < 10 ? '0' : '') + n + '.js';
    sc.onload = function () { cb(!!(window.Jeux && window.Jeux[n])); };
    sc.onerror = function () { cb(false); };
    document.body.appendChild(sc);
  }

  function startGame(n) {
    var token = ++gameToken;
    body.innerHTML = '';
    skipBtn.hidden = false;
    skipBtn.textContent = 'passer';
    body.appendChild(U.el('p', { 'class': 'consigne', text: C.jeux[n - 1].consigne }));
    var stage = U.el('div', { 'class': 'stage' }, [U.el('p', { 'class': 'loading', text: 'Chargement…' })]);
    body.appendChild(stage);

    loadGame(n, function (ok) {
      if (token !== gameToken) return;
      stage.innerHTML = '';
      if (!ok) {
        stage.appendChild(U.el('p', { 'class': 'soon', text: '🎁 Ce jeu est encore en cours d\'emballage… Touche « passer » pour découvrir ton indice.' }));
        return;
      }
      var finished = false;
      try {
        cleanup = window.Jeux[n](stage, function (res) {
          if (finished || token !== gameToken) return;
          finished = true;
          res = (res === 'win') ? 'win' : 'lose';
          later(700, function () {
            if (token !== gameToken) return;
            stopGame();
            finish(n, res);
          });
        });
      } catch (err) {
        if (window.console) console.error(err);
        stage.innerHTML = '';
        stage.appendChild(U.el('p', { 'class': 'soon', text: '😅 Petit souci avec ce jeu. Touche « passer » pour découvrir ton indice.' }));
      }
    });
  }

  function finish(n, res) {
    gameToken++;
    stopGame();
    mem[n] = { r: res, phrase: enigmeOf(n), t: Date.now() };
    save();
    Tree.refresh(stateOf);
    showReveal(n, res, false);
  }

  function showReveal(n, res, again) {
    clearTimers();
    skipBtn.hidden = true;
    body.innerHTML = '';
    body.scrollTop = 0;
    var phrase = enigmeOf(n) || (mem[n] && mem[n].phrase) || '…';
    var wrap = U.el('div', { 'class': 'reveal' });

    var card = U.el('div', { 'class': 'phrase-card' }, [
      U.el('p', { 'class': 'phrase', text: phrase })
    ]);
    var back = U.el('button', { 'class': 'btn', type: 'button', text: 'Retour au sapin', onclick: closeModal });

    if (again) {
      wrap.appendChild(U.el('div', { 'class': 'big-emoji', text: '🎁' }));
      wrap.appendChild(U.el('p', { 'class': 'res-msg', text: 'Tu as déjà découvert cet indice 💛' }));
      card.className += ' show';
    } else if (res === 'win') {
      var gift = U.el('div', { 'class': 'gift-anim wobble' }, [
        U.el('div', { 'class': 'g-glow' }), U.el('div', { 'class': 'g-box' }), U.el('div', { 'class': 'g-lid' })
      ]);
      wrap.appendChild(gift);
      wrap.appendChild(U.el('p', { 'class': 'res-msg', text: U.pick(C.messagesVictoire) }));
      later(700, function () {
        gift.className = 'gift-anim open';
        U.confetti({ count: 150, spread: 3.2, y: 0.4, power: 1.1 });
      });
      later(1400, function () { card.className += ' show'; });
    } else {
      wrap.appendChild(U.el('div', { 'class': 'big-emoji', text: res === 'skip' ? '🙈' : '🫶' }));
      var list = res === 'skip' ? C.messagesPasser : C.messagesDefaite;
      wrap.appendChild(U.el('p', { 'class': 'res-msg', text: U.pick(list) }));
      later(300, function () { card.className += ' show'; });
    }
    wrap.appendChild(card);
    wrap.appendChild(back);
    body.appendChild(wrap);
  }

  /* bouton « passer » : discret, demande une seconde touche pour éviter les erreurs */
  skipBtn.addEventListener('click', function () {
    if (!activeDay || mem[activeDay]) return;
    if (!skipArmed) {
      skipBtn.textContent = 'vraiment passer ? retouche';
      skipArmed = setTimeout(function () { skipArmed = 0; skipBtn.textContent = 'passer'; }, 3000);
      return;
    }
    clearTimeout(skipArmed); skipArmed = 0;
    var n = activeDay;
    finish(n, 'skip');
  });
  $('m-close').addEventListener('click', closeModal);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  /* ---------- Mes cadeaux (données : data/cadeaux.js) ---------- */
  function giftInfo(n) {
    var g = cadeauOf(n) || {};
    return { nom: g.nom || ('Cadeau du jour ' + n), image: g.image || '' };
  }
  function giftImg(n) {
    var info = giftInfo(n);
    if (!info.image) return U.el('div', { 'class': 'coll-emoji', text: '🎁' });
    var img = U.el('img', { src: info.image, alt: info.nom, draggable: 'false' });
    img.onerror = function () {
      var p = img.parentNode;
      if (p) p.replaceChild(U.el('div', { 'class': 'coll-emoji', text: '🎁' }), img);
    };
    return img;
  }
  function openCollection() {
    activeDay = 0;
    $('m-day').textContent = 'Ta collection';
    $('m-title').textContent = 'Mes cadeaux';
    modal.hidden = false;
    document.body.className = 'lock';
    Snow.stop();
    skipBtn.hidden = true;
    showCollection();
  }
  function showCollection() {
    clearTimers();
    body.innerHTML = '';
    body.scrollTop = 0;
    /* on ne montre que les jours déjà atteints */
    if (currentDay < 1) {
      body.appendChild(U.el('div', { 'class': 'big-emoji', text: '🎁' }));
      body.appendChild(U.el('p', { 'class': 'res-msg', text: 'Ta collection commence le 1er décembre. Encore un tout petit peu de patience 😘' }));
    } else {
      body.appendChild(U.el('p', { 'class': 'consigne', text: countGot() + ' cadeau' + (countGot() > 1 ? 'x' : '') + ' reçu' + (countGot() > 1 ? 's' : '') }));
      var grid = U.el('div', { 'class': 'coll-grid' });
      for (var n = 1; n <= currentDay; n++) {
        var st = got[n] ? 'got' : 'ready';
        var card = U.el('button', { 'class': 'coll-card ' + st, type: 'button' });
        if (st === 'got') {
          card.appendChild(giftImg(n));
          card.appendChild(U.el('span', { 'class': 'coll-lbl', text: giftInfo(n).nom }));
        } else {
          card.appendChild(U.el('div', { 'class': 'coll-emoji', text: '🎁' }));
          card.appendChild(U.el('span', { 'class': 'coll-lbl', text: 'Jour ' + n }));
        }
        (function (d, s) {
          card.addEventListener('click', function () {
            if (s === 'got') showGift(d, false);
            else askGift(d);
          });
        })(n, st);
        grid.appendChild(card);
      }
      body.appendChild(grid);
    }
    body.appendChild(U.el('button', { 'class': 'btn', type: 'button', text: 'Retour au sapin', onclick: closeModal }));
  }
  function askGift(n) {
    body.innerHTML = '';
    body.scrollTop = 0;
    body.appendChild(U.el('div', { 'class': 'reveal' }, [
      U.el('div', { 'class': 'big-emoji', text: '⚠️' }),
      U.el('p', { 'class': 'res-msg', html: 'Attends, Laura 🙈<br>Tu as <b>vraiment</b> reçu le cadeau du jour ' + n + ' ?<br>Sinon ça va le dévoiler !' }),
      U.el('button', { 'class': 'btn', type: 'button', text: 'Oui, je l\'ai reçu 🎁', onclick: function () {
        got[n] = true; saveGot();
        $('coll-count').textContent = '(' + countGot() + '/24)';
        showGift(n, true);
      } }),
      U.el('div', {}, [U.el('button', { 'class': 'btn secondary', type: 'button', text: 'Pas encore', onclick: showCollection })])
    ]));
  }
  function showGift(n, first) {
    clearTimers();
    body.innerHTML = '';
    body.scrollTop = 0;
    var info = giftInfo(n);
    var view = U.el('div', { 'class': 'reveal gift-view' }, [
      U.el('div', { 'class': 'gift-pic' + (first ? ' pop' : '') }, [giftImg(n)]),
      U.el('p', { 'class': 'phrase', text: info.nom }),
      U.el('button', { 'class': 'btn', type: 'button', text: 'Retour à mes cadeaux', onclick: showCollection })
    ]);
    body.appendChild(view);
    if (first) later(300, function () { U.confetti({ count: 140, spread: 3.2, y: 0.4, power: 1.1 }); });
  }
  $('coll-btn').addEventListener('click', openCollection);

  /* ---------- Musique (optionnelle) ---------- */
  var audio = $('audio'), mbtn = $('music');
  audio.addEventListener('loadedmetadata', function () { mbtn.hidden = false; });
  audio.addEventListener('error', function () { mbtn.hidden = true; });
  audio.volume = 0.5;
  audio.src = C.musique;
  mbtn.addEventListener('click', function () {
    if (audio.paused) {
      var p = audio.play();
      if (p && p.catch) p.catch(function () { /* ignoré */ });
      mbtn.className = 'music on';
      mbtn.textContent = '🔊';
      mbtn.setAttribute('aria-label', 'Couper la musique');
    } else {
      audio.pause();
      mbtn.className = 'music';
      mbtn.textContent = '🎵';
      mbtn.setAttribute('aria-label', 'Lancer la musique');
    }
  });

  /* ---------- Démarrage ---------- */
  $('titre').textContent = C.titre;
  document.title = C.titre;
  Tree.build($('tree'), openDay);
  computeDays();
  if (testMode) {
    $('test-banner').hidden = false;
    $('test-text').textContent = 'Mode test : ' + (testMode === 'all' ? 'tout débloqué' : 'jour ' + testMode) + ' · ta vraie sauvegarde n\'est pas touchée';
    $('test-reset').addEventListener('click', function () {
      mem = {}; got = {};
      try { localStorage.removeItem(KEY); localStorage.removeItem(GKEY); } catch (e) { /* ignoré */ }
      refreshAll();
    });
  }
  refreshAll();

  /* si la page reste ouverte jusqu'au lendemain */
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && modal.hidden) refreshAll();
  });
})();
