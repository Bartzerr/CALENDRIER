/* Neige en canvas, légère. Snow.start() / Snow.stop() */
(function () {
  'use strict';
  var cv = document.getElementById('snow');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var flakes = [], W = 0, H = 0, running = false, raf = 0, last = 0, rt = 0;

  function init() {
    W = cv.width = window.innerWidth;
    H = cv.height = window.innerHeight;
    var n = Math.round(Math.min(60, Math.max(25, W / 8)));
    if (reduce) n = 0;
    flakes = [];
    for (var i = 0; i < n; i++) {
      flakes.push({
        x: Math.random() * W, y: Math.random() * H,
        r: 1 + Math.random() * 2.2, v: 20 + Math.random() * 35, d: Math.random() * 6.28
      });
    }
  }
  function frame(t) {
    if (!running) return;
    var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
    last = t;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v * dt; f.d += dt; f.x += Math.sin(f.d) * 14 * dt;
      if (f.y > H + 5) { f.y = -5; f.x = Math.random() * W; }
      ctx.moveTo(f.x + f.r, f.y);
      ctx.arc(f.x, f.y, f.r, 0, 6.2832);
    }
    ctx.fill();
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (running) return;
    running = true; last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(init, 200);
  });
  init();
  window.Snow = { start: start, stop: stop };
  start();
})();
