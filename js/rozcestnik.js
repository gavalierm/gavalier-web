/**
 * Rozcestník hlavnej stránky (D-0034, D-0035).
 * - Každý pás strieda nápady zákazníka (každých 5 s, pásy posunuté o 1,2 s); mimo obrazovky stojí (pod myšou nie,
 *   lebo pásy sú široké na celé okno a myš je takmer vždy nad niektorým).
 * - Čip „Zákazník“ leží v každom páse inde; s myšou (pointer: fine) ide za kurzorom.
 * - Gumová šípka od čipu k citátu: koniec sa kĺže po okraji citátu k najbližšiemu bodu, ku ktorému vedie čiara
 *   bez prekríženia iného riadku; krivka sa ohýba od citátu preč. Vnútorné body krivky sú pružiny (zaostávajú,
 *   prekmitnú, dokmitajú), natiahnutá guma je tenšia.
 * Výkon: rozmery sa merajú iba pri zmene veľkosti a výmene citátu (súradnice sú voči pásu, rolovanie ich nemení);
 * animácia beží iba pre pásy na obrazovke a zastaví sa, keď žiadny nie je vidieť; bez myši (mobil) čip nekmitá
 * a animácia sa zastaví aj po ustálení šípky, aby počas rolovania nebrala výkon.
 */
(function () {
  'use strict';
  var areas = [].slice.call(document.querySelectorAll('.oblast'));
  if (!areas.length) return;
  document.documentElement.classList.add('roz-js');

  var fine = matchMedia('(pointer: fine)').matches;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NARROW = 820;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var f1 = function (n) { return n.toFixed(1); };
  // pružina: bod sa ťahá k cieľu silou k a stráca rýchlosť tlmením d
  var spring = function (o, tx, ty, k, d) { o.vx = (o.vx + (tx - o.x) * k) * d; o.vy = (o.vy + (ty - o.y) * k) * d; o.x += o.vx; o.y += o.vy; };

  // pokojová poloha čipu: v každom páse inde (q citát, l jeho posledný riadok, g CTA, p fotka, c čip)
  var REST = {
    inovacie: { d: function (q, l, g, p, c) { return [q.right + 56, q.top + 10]; },
              m: function (q, l, g, p, c) { return [q.left + q.width * .6 - c.w / 2, q.top - 62]; } },
    weby:   { d: function (q, l, g, p, c) { return [q.right + 70, q.top - 14]; },
              m: function (q, l, g, p, c) { return [q.right - c.w, q.top - 62]; } },
    eventy: { d: function (q, l, g, p, c) { return [q.left + q.width * .5, q.top - 76]; },
              m: function (q, l, g, p, c) { return [q.left + 112, q.top - 62]; } },
    ai:     { d: function (q, l, g, p, c) { return [p.left - c.w + 30, p.top + p.height * .3]; },
              m: function (q, l, g, p, c) { return [q.left + q.width * .5, q.top - 62]; } },
    siete:  { d: function (q, l, g, p, c) { return [q.right + 44, q.bottom + 6]; },
              m: function (q, l, g, p, c) { return [q.left + q.width * .72 - c.w / 2, q.top - 62]; } }
  };

  var items = areas.map(function (a, k) {
    var svg = a.querySelector('.oblast__sipka'), paths = svg.querySelectorAll('path');
    var it = { a: a, inn: a.querySelector('.oblast__in'), chip: a.querySelector('.oblast__zakaznik'), curve: paths[0], head: paths[1],
      says: [].slice.call(a.querySelectorAll('.oblast__napad')), i: 0, rest: REST[a.getAttribute('data-oblast')] || REST.weby,
      phase: k * 1.7, vis: false, hover: false, cx: 0, cy: 0, L: null };
    if (fine) {
      a.addEventListener('pointermove', function (e) { var b = it.inn.getBoundingClientRect(); it.hover = true; it.cx = e.clientX - b.left + 14; it.cy = e.clientY - b.top + 16; wake(); });
      a.addEventListener('pointerleave', function () { it.hover = false; });
    }
    return it;
  });

  // rozmery pásu voči jeho vnútru: riadky citátu, citát, posledný riadok, CTA, fotka, čip, pokojová poloha
  function measure(it) {
    var b = it.inn.getBoundingClientRect();
    var rel = function (r) { return { left: r.left - b.left, right: r.right - b.left, top: r.top - b.top, bottom: r.bottom - b.top, width: r.width, height: r.height }; };
    var range = document.createRange(); range.selectNodeContents(it.says[it.i].querySelector('.oblast__citat span'));
    var lines = [].slice.call(range.getClientRects()).map(rel);
    var q = rel(range.getBoundingClientRect()), l = lines[lines.length - 1];
    var c = { w: it.chip.offsetWidth, h: it.chip.offsetHeight };
    var pos = it.rest[window.innerWidth <= NARROW ? 'm' : 'd'](q, l, rel(it.a.querySelector('.oblast__cta').getBoundingClientRect()), rel(it.a.querySelector('.oblast__foto').getBoundingClientRect()), c);
    var rx = clamp(pos[0], 8, b.width - c.w - 8), ry = clamp(pos[1], 8, b.height - c.h - 8);
    it.L = { w: b.width, h: b.height, lines: lines, c: c, rx: rx, ry: ry, qx: q.left + q.width / 2, qy: q.top + q.height / 2 };
    var e = near(it.L, rx + c.w / 2, ry + c.h / 2);
    it.L.rd = Math.hypot(e[0] - clamp(e[0], rx, rx + c.w), e[1] - clamp(e[1], ry, ry + c.h)) || 1;
  }
  // úsečka (x1, y1)-(x2, y2) prechádza obdĺžnikom písmen riadku (bez prázdneho miesta nad a pod písmenami)
  function crosses(r, x1, y1, x2, y2) {
    var t0 = 0, t1 = 1, dx = x2 - x1, dy = y2 - y1;
    var p = [-dx, dx, -dy, dy], q = [x1 - r.left, r.right - x1, y1 - (r.top + r.height * .22), (r.bottom - r.height * .22) - y1];
    for (var i = 0; i < 4; i++) {
      if (p[i] === 0) { if (q[i] < 0) return false; continue; }
      var t = q[i] / p[i];
      if (p[i] < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
    }
    return true;
  }
  // bod citátu najbližší k (x, y), 10 px pred textom; prednosť má bod, ku ktorému čiara neprekríži iný riadok
  function near(L, x, y) {
    var ex = 0, ey = 0, best = Infinity;
    L.lines.forEach(function (r) {
      var px = clamp(x, r.left, r.right), py = clamp(y, r.top + r.height * .15, r.bottom - r.height * .1), dd = Math.hypot(x - px, y - py);
      if (dd > 0) { px += (x - px) / dd * 10; py += (y - py) / dd * 10; }
      if (L.lines.some(function (o) { return o !== r && crosses(o, x, y, px, py); })) dd += 1e4;
      if (dd < best) { best = dd; ex = px; ey = py; }
    });
    return [ex, ey];
  }

  function step(it, t) {
    var L = it.L, c = L.c, tx = L.rx, ty = L.ry;
    if (it.hover) { tx = clamp(it.cx, 8, L.w - c.w - 8); ty = clamp(it.cy, 8, L.h - c.h - 8); }
    else if (!still && fine) ty += Math.sin(t / 650 + it.phase) * 4;
    if (!it.ch) it.ch = { x: tx, y: ty, vx: 0, vy: 0 };
    if (still) { it.ch.x = tx; it.ch.y = ty; } else spring(it.ch, tx, ty, it.hover ? .2 : .06, it.hover ? .7 : .84);
    it.chip.style.transform = 'translate(' + f1(it.ch.x) + 'px,' + f1(it.ch.y) + 'px)';

    var te = near(L, it.ch.x + c.w / 2, it.ch.y + c.h / 2);
    if (!it.an) it.an = { x: te[0], y: te[1], vx: 0, vy: 0 };
    if (still) { it.an.x = te[0]; it.an.y = te[1]; } else spring(it.an, te[0], te[1], .12, .78);
    var ex = it.an.x, ey = it.an.y;
    var sx = clamp(ex, it.ch.x, it.ch.x + c.w), sy = clamp(ey, it.ch.y, it.ch.y + c.h);
    var dx = ex - sx, dy = ey - sy, d = Math.hypot(dx, dy) || 1;
    // ohyb na stranu od stredu citátu, aby oblúk nešiel cez text
    var mx = sx + dx / 2, my = sy + dy / 2, side = ((-dy) * (mx - L.qx) + dx * (my - L.qy)) >= 0 ? 1 : -1;
    var bend = Math.min(56, d * .28) * side, nx = -dy / d * bend, ny = dx / d * bend;
    var t1x = sx + dx / 3 + nx, t1y = sy + dy / 3 + ny, t2x = sx + dx * 2 / 3 + nx * .7, t2y = sy + dy * 2 / 3 + ny * .7;
    if (!it.c1) { it.c1 = { x: t1x, y: t1y, vx: 0, vy: 0 }; it.c2 = { x: t2x, y: t2y, vx: 0, vy: 0 }; }
    if (still) { it.c1.x = t1x; it.c1.y = t1y; it.c2.x = t2x; it.c2.y = t2y; }
    else { spring(it.c1, t1x, t1y, .09, .8); spring(it.c2, t2x, t2y, .05, .86); }
    var moving = it.hover || (fine && !still) || [it.ch, it.an, it.c1, it.c2].some(function (o) { return Math.abs(o.vx) + Math.abs(o.vy) > .02; })
      || Math.abs(it.ch.x - tx) + Math.abs(it.ch.y - ty) > .5;
    if (d < 10) { it.curve.setAttribute('d', ''); it.head.setAttribute('d', ''); return moving; }
    var w = f1(clamp(2.4 * Math.sqrt(L.rd / d), 1.6, 3.4));
    it.curve.style.strokeWidth = w; it.head.style.strokeWidth = w;
    it.curve.setAttribute('d', 'M' + f1(sx) + ' ' + f1(sy) + 'C' + f1(it.c1.x) + ' ' + f1(it.c1.y) + ' ' + f1(it.c2.x) + ' ' + f1(it.c2.y) + ' ' + f1(ex) + ' ' + f1(ey));
    var ux = ex - it.c2.x, uy = ey - it.c2.y, ul = Math.hypot(ux, uy) || 1, H = 11, cs = Math.cos(.5), sn = Math.sin(.5), ax = ux / ul, ay = uy / ul;
    it.head.setAttribute('d', 'M' + f1(ex - H * (ax * cs - ay * sn)) + ' ' + f1(ey - H * (ay * cs + ax * sn)) + 'L' + f1(ex) + ' ' + f1(ey) +
      'L' + f1(ex - H * (ax * cs + ay * sn)) + ' ' + f1(ey - H * (ay * cs - ax * sn)));
    return moving;
  }

  var running = false;
  function frame(t) {
    var any = false;
    items.forEach(function (it) { if (it.vis) { if (!it.L) measure(it); if (step(it, t)) any = true; } });
    running = any;
    if (any) requestAnimationFrame(frame);
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(frame); } }

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { items.forEach(function (it) { if (it.a === e.target) it.vis = e.isIntersecting; }); });
    wake();
  }, { rootMargin: '100px 0px' });
  items.forEach(function (it) { io.observe(it.a); });

  var ro = new ResizeObserver(function () { items.forEach(function (it) { it.L = null; }); wake(); });
  items.forEach(function (it) { ro.observe(it.inn); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { items.forEach(function (it) { it.L = null; }); wake(); });

  // striedanie nápadov: citát ostane, kým sa dá pokojne prečítať (citát aj veta pod ním, aspoň 9 s);
  // čas plynie iba vtedy, keď je celý citát na obrazovke, aby sa citát nevymenil hneď po príchode k pásu.
  // Po výmene sa citát odmeria dvakrát: hneď a po dobehnutí prechodu (transform posúva riadky)
  var TICK = 250;
  var dwell = function (el) { return Math.max(9000, 3500 + el.textContent.trim().split(/\s+/).length * 350); };
  items.forEach(function (it) { it.t = 0; });
  setInterval(function () {
    if (document.hidden) return;
    items.forEach(function (it) {
      if (it.says.length < 2 || !it.vis) return;
      var r = it.says[it.i].getBoundingClientRect();
      if (r.top < 0 || r.bottom > innerHeight) return;  // celý citát na obrazovke
      it.t += TICK;
      if (it.t < dwell(it.says[it.i])) return;
      it.t = 0;
      var o = it.says[it.i]; it.i = (it.i + 1) % it.says.length;
      o.classList.remove('is-on'); o.classList.add('is-out');
      setTimeout(function () { o.classList.remove('is-out'); }, 700);
      it.says[it.i].classList.add('is-on');
      it.L = null; wake(); setTimeout(function () { it.L = null; wake(); }, 1150);
    });
  }, TICK);
})();
