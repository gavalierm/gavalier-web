/**
 * Rolovanie — úvod: postava sa pri rolovaní stránky prezlieka do profesií (Weby, IT siete, AI agenti, Eventy).
 * Snímky sú v assets/rolovanie/ (1080 px) a assets/rolovanie/m/ (720 px, úzke okno).
 * Rolovanie okna určuje snímku, obraz dobieha rolovanie. Pri prefers-reduced-motion sa ukazujú iba zastávky.
 * Dĺžky v násobkoch výšky scény: úvod 0,22, prechod 0,78, zastávka 0,42.
 */
(function () {
  'use strict';
  var film = document.querySelector('.rol');
  if (!film) return;
  var LEN = [64, 85, 68, 53], CLIPS = 'ABCD', EDGE = [[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.17,0.42,0.83,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0.73,0.44,0.13,0,0,0,0,0,0]], INTRO = 0.22, TRANS = 0.78, HOLD = 0.42, NARROW = 820;
  var stage = film.querySelector('.rol__stage'), cv = film.querySelector('.rol__canvas'), cx = cv.getContext('2d');
  var panel = film.querySelector('.rol__side'), hdr = document.getElementById('siteHeader');
  var bigs = [].slice.call(film.querySelectorAll('.rol__big')), caps = [].slice.call(film.querySelectorAll('.rol__cap'));
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // Skúšobný druhý spôsob (?pohyb=prehrat): rolovanie prechod iba spustí a ten sa prehrá sám rovnomerne
  var play = !still && /[?&]pohyb=prehrat/.test(location.search), FPS = 60, down = true, lastY = window.scrollY, then = 0;
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  var names = [], edge = [], seg = [{ a: 0, b: INTRO, f: 0, g: 0, cap: 0 }], total = INTRO, ends = [], keys = {};
  LEN.forEach(function (n, c) {
    var f0 = names.length, i;
    for (i = 0; i < n; i++) { names.push(CLIPS[c] + '-' + ('00' + i).slice(-3) + '.webp'); edge.push(EDGE[c][i]); }
    seg.push({ a: total, b: total + TRANS, f: f0, g: names.length - 1, cap: -1 }); total += TRANS;
    seg.push({ a: total, b: total + HOLD, f: names.length - 1, g: names.length - 1, cap: c + 1 }); total += HOLD;
    ends.push(names.length - 1);
  });
  // Podiel čierneho panela: rastie pred dotykom ľavého kraja a doznieva po ňom (v rámci jedného klipu)
  var side = edge.map(function (_, i) {
    var end = ends.filter(function (e) { return e >= i; })[0], start = end - LEN[ends.indexOf(end)] + 1, v = 0, d, p;
    for (d = 0; d < 18; d++) if (edge[i + d] > 0 && i + d <= end) { v = 1 - Math.max(0, d - 1) / 17; break; }
    for (p = i; p >= start; p--) if (edge[p] > 0) { var L = Math.max(1, Math.min(17, end - p)); v = Math.max(v, 1 - (i - p) / L); break; }
    return Math.max(0, v);
  });

  // blob = stiahnutá snímka (všetky), bmp = dekódovaná (iba okno okolo aktuálnej, kvôli pamäti telefónu)
  var blob = [], bmp = [], asked = [], decoding = {}, nDec = 0, gen = 0, dir = 1;
  var small = false, res = 1080, size = 0, h = 0, w = 0, cur = 0, goal = 0, last = -1, lastP = -1, busy = false, queue = [], active = 0, started = false;
  var AHEAD = 28, BEHIND = 8, KEEP = 40;

  function url(i) { return 'assets/rolovanie/' + (small ? 'm/' : '') + names[i]; }
  function load(i, done) {
    if (asked[i]) { if (done) done(); return; }
    asked[i] = true; var g = gen;
    fetch(url(i)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(function (b) { if (g !== gen) return; blob[i] = b; decode(); }, function () { if (g === gen) asked[i] = false; })
      .then(done);
  }
  function pump() {
    while (active < 8 && queue.length) {
      var c = Math.round(cur), best = 0, bv = 1e9, k, v;
      for (k = 0; k < queue.length; k++) { v = (queue[k] - c) * dir; v = v >= 0 ? v : -v * 3; if (v < bv) { bv = v; best = k; } }
      var i = queue.splice(best, 1)[0]; if (asked[i]) continue;
      active++; load(i, function () { active--; pump(); });
    }
  }
  // Dekóduje mimo hlavného vlákna snímky v smere rolovania, najbližšie ako prvé
  function decode() {
    var c = Math.round(cur), k, j, order = [c];
    for (k = 1; k <= AHEAD; k++) { order.push(c + k * dir); if (k <= BEHIND) order.push(c - k * dir); }
    for (j = 0; j < order.length && nDec < 3; j++) one(order[j]);
    // keď okno ešte nie je stiahnuté, aspoň najbližšia stiahnutá snímka
    if (near(c) < 0 && nDec < 3) for (k = 1; k < names.length; k++) { if (blob[c - k]) { one(c - k); break; } if (blob[c + k]) { one(c + k); break; } }
  }
  function one(i) {
    if (i < 0 || i >= names.length || !blob[i] || bmp[i] || decoding[i]) return;
    decoding[i] = true; nDec++; var g = gen;
    createImageBitmap(blob[i]).then(function (m) {
      if (g !== gen) { m.close(); return; }
      delete decoding[i]; nDec--; bmp[i] = m;
      var c = Math.round(cur), k;
      for (k in bmp) if (Math.abs(k - c) > KEEP && +k !== last) { bmp[k].close(); delete bmp[k]; }
      if (last < 0 || Math.abs(i - c) < Math.abs(last - c)) { last = -1; draw(c); }
      decode();
    }, function () { if (g === gen) { delete decoding[i]; nDec--; blob[i] = null; asked[i] = false; } });
  }
  function start() {
    var i, k; for (k in bmp) bmp[k].close();
    gen++; blob = []; bmp = []; asked = []; decoding = {}; nDec = 0; queue = []; active = 0; last = -1;
    load(0); for (i = 0; i < names.length; i += 8) load(i);
    ends.forEach(function (e) { load(e); });
    if (saveData) return;
    for (i = 0; i < names.length; i++) if (!asked[i]) queue.push(i);
    pump();
  }
  function near(i) { var k; if (bmp[i]) return i; for (k = 1; k < names.length; k++) { if (bmp[i - k]) return i - k; if (bmp[i + k]) return i + k; } return -1; }
  function draw(i) {
    var n = near(i); if (n < 0 || n === last) return; last = n;
    cx.clearRect(0, 0, cv.width, cv.height); cx.drawImage(bmp[n], 0, 0, cv.width, cv.height);
    var p = w > NARROW && size < w - 2 ? side[n] : 0;
    if (p !== lastP) { lastP = p; panel.style.transform = 'translateX(' + (-101 + 101 * p).toFixed(2) + '%)'; }
  }
  function read() {
    var span = Math.max(1, film.offsetHeight - h), p = Math.max(0, Math.min(1, (hdr.offsetHeight - film.getBoundingClientRect().top) / span)) * total, s = seg[0], k;
    for (k = 0; k < seg.length; k++) if (p >= seg[k].a) s = seg[k];
    var q = Math.min(1, (p - s.a) / (s.b - s.a)), cap = s.cap;
    goal = s.f + (s.g - s.f) * q; if (still) goal = q > 0.5 ? s.g : s.f;
    if (window.scrollY !== lastY) { down = window.scrollY > lastY; lastY = window.scrollY; }
    if (play && cap < 0) { goal = down ? s.g : s.f; cap = seg[seg.indexOf(s) + (down ? 1 : -1)].cap; }
    if (cap < 0) { k = seg.indexOf(s); cap = q < 0.03 ? seg[k - 1].cap : seg[k + 1].cap; }
    caps.forEach(function (e, n) { e.classList.toggle('on', n === cap); });
    bigs.forEach(function (e, n) { e.classList.toggle('on', n + 1 === cap); });
    var B = bigs[cap - 1];
    if (B) {
      var k0 = seg.findIndex(function (z) { return z.cap === cap; }), a0 = seg[k0 - 1].a, b0 = seg[k0].b, u = Math.max(0, Math.min(1, (p - a0) / (b0 - a0)));
      B.style.transform = still ? 'none' : 'translate3d(0,' + ((0.5 - u) * size * 0.07).toFixed(1) + 'px,0) scale(' + (1.06 - u * 0.06).toFixed(4) + ')';
    }
  }
  function tick(now) {
    var d = goal - cur, dt = then ? Math.min(50, now - then) / 1000 : 1 / 60; then = now; if (d) dir = d > 0 ? 1 : -1;
    // pri preskočení viacerých zastávok sa prehrávanie zrýchli
    if (play) cur = Math.abs(d) <= FPS * dt ? goal : cur + dir * Math.max(FPS, Math.abs(d) * 1.5) * dt;
    else cur = still || Math.abs(d) < 0.4 ? goal : cur + d * 0.38;
    draw(Math.round(cur)); decode(); if (cur !== goal) requestAnimationFrame(tick); else { busy = false; then = 0; }
  }
  function kick() { read(); if (!busy) { busy = true; requestAnimationFrame(tick); } }
  // Výška pre rolovanie je svh (najmenšia viditeľná): pri skrytí lišty na mobile sa nemení, nič neposkočí
  var probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none';
  document.body.appendChild(probe);
  function fit() {
    var hh = hdr ? hdr.offsetHeight : 52, nh = Math.max(460, (probe.offsetHeight || window.innerHeight) - hh), nw = film.clientWidth;
    if (started && nh === h && nw === w) return;
    h = nh; w = nw;
    // telefón: obraz od okraja po okraj; širšie úzke okno (tablet na výšku) nechá miesto textu
    size = Math.round(w > NARROW ? Math.min(h, w * 0.64) : w <= 600 ? w : Math.min(w, h * 0.7));
    film.style.setProperty('--hh', hh + 'px'); film.style.setProperty('--s', size + 'px'); film.style.height = Math.round(h * (1 + total)) + 'px';
    var wantSmall = w <= NARROW;
    if (wantSmall !== small || !started) { small = wantSmall; res = small ? 720 : 1080; started = true; start(); }
    var r = Math.min(2, window.devicePixelRatio || 1); cv.width = cv.height = Math.min(res, Math.round(size * r)); cx.imageSmoothingQuality = 'high'; last = -1; kick();
  }
  window.addEventListener('scroll', kick, { passive: true });
  new ResizeObserver(fit).observe(film);
  window.addEventListener('resize', fit);
  fit();
  window.__film = { total: function () { return total; }, seg: seg, frames: names.length, state: function () { return { cur: cur, goal: goal, last: last, h: h, size: size, small: small, loaded: blob.filter(Boolean).length, decoded: Object.keys(bmp).length }; } };
})();
