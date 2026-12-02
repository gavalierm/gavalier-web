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

  var img = [], small = false, res = 1080, size = 0, h = 0, w = 0, cur = 0, goal = 0, last = -1, lastP = -1, busy = false, queue = [], active = 0;

  function url(i) { return 'assets/rolovanie/' + (small ? 'm/' : '') + names[i]; }
  function load(i) {
    if (img[i]) return; var m = img[i] = new Image(), set = small; m.decoding = 'async';
    m.onload = function () { m.ok = 1; if (set === small && (last < 0 || Math.abs(i - Math.round(cur)) < 9)) { last = -1; kick(); } };
    m.src = url(i);
  }
  function pump() {
    while (active < 4 && queue.length) {
      var c = Math.round(cur), b = 0, k;
      for (k = 1; k < queue.length; k++) if (Math.abs(queue[k] - c) < Math.abs(queue[b] - c)) b = k;
      var i = queue.splice(b, 1)[0]; if (img[i]) continue;
      active++; load(i);
      (function (m) { function done() { active--; pump(); } m.addEventListener('load', done); m.addEventListener('error', done); })(img[i]);
    }
  }
  function start() {
    var i; img = []; queue = []; active = 0; last = -1;
    load(0); for (i = 0; i < names.length; i += 8) load(i);
    ends.forEach(function (e) { load(e); });
    if (saveData) return;
    for (i = 0; i < names.length; i++) if (!img[i]) queue.push(i);
    var go = function () { pump(); };
    if (document.readyState === 'complete') setTimeout(go, 200); else window.addEventListener('load', function () { setTimeout(go, 200); });
  }
  function near(i) { for (var k = 0; k < names.length; k++) { if (img[i - k] && img[i - k].ok) return i - k; if (img[i + k] && img[i + k].ok) return i + k; } return -1; }
  function draw(i) {
    var n = near(i); if (n < 0 || n === last) return; last = n;
    cx.clearRect(0, 0, cv.width, cv.height); cx.drawImage(img[n], 0, 0, cv.width, cv.height);
    var p = w > NARROW && size < w - 2 ? side[n] : 0;
    if (p !== lastP) { lastP = p; panel.style.transform = 'translateX(' + (-101 + 101 * p).toFixed(2) + '%)'; }
  }
  function read() {
    var span = Math.max(1, film.offsetHeight - h), p = Math.max(0, Math.min(1, (hdr.offsetHeight - film.getBoundingClientRect().top) / span)) * total, s = seg[0], k;
    for (k = 0; k < seg.length; k++) if (p >= seg[k].a) s = seg[k];
    var q = Math.min(1, (p - s.a) / (s.b - s.a)), cap = s.cap;
    goal = s.f + (s.g - s.f) * q; if (still) goal = q > 0.5 ? s.g : s.f;
    if (cap < 0) { k = seg.indexOf(s); cap = q < 0.03 ? seg[k - 1].cap : seg[k + 1].cap; }
    caps.forEach(function (e, n) { e.classList.toggle('on', n === cap); });
    bigs.forEach(function (e, n) { e.classList.toggle('on', n + 1 === cap); });
    var B = bigs[cap - 1];
    if (B) {
      var k0 = seg.findIndex(function (z) { return z.cap === cap; }), a0 = seg[k0 - 1].a, b0 = seg[k0].b, u = Math.max(0, Math.min(1, (p - a0) / (b0 - a0)));
      B.style.transform = still ? 'none' : 'translate3d(0,' + ((0.5 - u) * size * 0.07).toFixed(1) + 'px,0) scale(' + (1.06 - u * 0.06).toFixed(4) + ')';
    }
  }
  function tick() { var d = goal - cur; cur = still || Math.abs(d) < 0.4 ? goal : cur + d * 0.38; draw(Math.round(cur)); if (cur !== goal) requestAnimationFrame(tick); else busy = false; }
  function kick() { read(); if (!busy) { busy = true; requestAnimationFrame(tick); } }
  function fit() {
    var hh = hdr ? hdr.offsetHeight : 52;
    film.style.setProperty('--hh', hh + 'px');
    stage.style.removeProperty('--h'); h = Math.max(520, window.innerHeight - hh);
    // lvh = najväčšia viditeľná výška: scéna siaha po spodok obrazovky aj po skrytí lišty a pri rolovaní sa nemení
    var sv = document.createElement('div'); sv.style.cssText = 'position:fixed;height:100lvh;width:0;visibility:hidden'; document.body.appendChild(sv);
    if (sv.offsetHeight) h = Math.max(520, Math.max(sv.offsetHeight, window.innerHeight) - hh); document.body.removeChild(sv);
    w = film.clientWidth; // telefón: obraz od okraja po okraj; širšie úzke okno (tablet na výšku) nechá miesto textu
    size = Math.round(w > NARROW ? Math.min(h, w * 0.64) : w <= 600 ? w : Math.min(w, h * 0.7));
    stage.style.setProperty('--h', h + 'px'); film.style.setProperty('--s', size + 'px'); film.style.height = Math.round(h * (1 + total)) + 'px';
    var wantSmall = w <= NARROW, first = !img.length;
    if (wantSmall !== small || first) { small = wantSmall; res = small ? 720 : 1080; start(); }
    var r = Math.min(2, window.devicePixelRatio || 1); cv.width = cv.height = Math.min(res, Math.round(size * r)); cx.imageSmoothingQuality = 'high'; last = -1; kick();
  }
  window.addEventListener('scroll', kick, { passive: true });
  var rw = 0; new ResizeObserver(function () { if (film.clientWidth !== rw || !rw) { rw = film.clientWidth; fit(); } }).observe(film);
  window.addEventListener('resize', function () { clearTimeout(window.__rolFit); window.__rolFit = setTimeout(fit, 120); });
  fit();
  window.__film = { total: function () { return total; }, seg: seg, frames: names.length, state: function () { return { cur: cur, goal: goal, last: last, h: h, size: size, small: small, loaded: img.filter(function (m) { return m && m.ok; }).length }; } };
})();
