/**
 * Rolovanie — úvod: postava sa prezlieka do profesií (Weby, IT siete, AI agenti, Eventy).
 * Text profesie drží na mieste, ďalší ho zospodu vytlačí; vtedy sa prechod spustí
 * a sám sa prehrá rovnomernou rýchlosťou (späť rovnako). Pri prefers-reduced-motion sa ukazujú iba zastávky.
 * Snímky sú v assets/rolovanie/ (1080 px) a assets/rolovanie/m/ (720 px, úzke okno).
 * Na zastávke sa cez plátno ukáže ostrá fotka foto-<n>.webp (1800 px, úzke okno 1200 px), zarovnaná so snímkami na pixel.
 */
(function () {
  'use strict';
  var film = document.querySelector('.rol');
  if (!film) return;
  var LEN = [64, 85, 68, 53], CLIPS = 'ABCD', EDGE = [[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0.17,0.42,0.83,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0.73,0.44,0.13,0,0,0,0,0,0]], FPS = 60, NARROW = 820;
  var cv = film.querySelector('.rol__canvas'), cx = cv.getContext('2d');
  var pic = film.querySelector('.rol__pic'), hdr = document.getElementById('siteHeader');
  var steps = [].slice.call(film.querySelectorAll('.rol__step'));
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches, then = 0;
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  var names = [], edge = [], ends = [], stops = [0];
  LEN.forEach(function (n, c) {
    for (var i = 0; i < n; i++) { names.push(CLIPS[c] + '-' + ('00' + i).slice(-3) + '.webp'); edge.push(EDGE[c][i]); }
    ends.push(names.length - 1); stops.push(names.length - 1);
  });
  // Sila vybledania ľavého okraja (počítač): rastie pred dotykom ľavého kraja a doznieva po ňom (v rámci jedného klipu)
  var fade = edge.map(function (_, i) {
    var end = ends.filter(function (e) { return e >= i; })[0], start = end - LEN[ends.indexOf(end)] + 1, v = 0, d, p;
    for (d = 0; d < 18; d++) if (edge[i + d] > 0 && i + d <= end) { v = 1 - Math.max(0, d - 1) / 17; break; }
    for (p = i; p >= start; p--) if (edge[p] > 0) { var L = Math.max(1, Math.min(17, end - p)); v = Math.max(v, 1 - (i - p) / L); break; }
    return Math.max(0, v);
  });

  // Ostré fotky zastávok ležia presne na plátne; počas prechodu sú skryté
  // Prvá fotka je v index.html (prvok LCP, viditeľný bez skriptu a vyberá si veľkosť cez srcset); ostatné vytvorí skript
  var first = pic.querySelector('.rol__still');
  var photos = stops.map(function (_, k) {
    if (!k && first) return first;
    var im = document.createElement('img');
    im.className = 'rol__canvas rol__still'; im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.decoding = 'async';
    pic.appendChild(im);
    return im;
  });
  var shown = first && first.classList.contains('is-on') ? 0 : -1, hide = 0, fresh = true;
  function still_(k) {
    if (k === shown) return;
    clearTimeout(hide);
    if (shown >= 0) photos[shown].classList.remove('is-on');
    cv.classList.remove('is-off');
    shown = -1;
    if (k < 0 || !photos[k].complete || !photos[k].naturalWidth) return;
    shown = k; photos[k].classList.add('is-on');
    hide = setTimeout(function () { cv.classList.add('is-off'); }, 220); // plátno zmizne až pod hotovou fotkou
  }
  function settle() { if (cur === goal) still_(stops.indexOf(goal)); }
  function loadPhotos(all) {
    photos.forEach(function (im, k) {
      if (!all !== !k) return; // najprv iba prvá fotka (LCP, je v index.html), ostatné s ďalšími snímkami
      im.onload = function () { if (!busy) settle(); };
      if (im.srcset) return;
      im.src = 'assets/rolovanie/' + (small ? 'm/' : '') + 'foto-' + k + '.webp';
    });
  }

  // blob = stiahnutá snímka (všetky), bmp = dekódovaná (iba okno okolo aktuálnej, kvôli pamäti telefónu)
  var blob = [], bmp = [], asked = [], decoding = {}, nDec = 0, gen = 0, dir = 1;
  var small = false, res = 1080, size = 0, h = 0, w = 0, cur = 0, goal = 0, last = -1, lastF = -1, busy = false, queue = [], active = 0, started = false;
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
    if (!fresh) still_(-1); fresh = false; loadPhotos();
    load(0);
    if (warm) frames();
  }
  // Ostatné snímky (spolu asi 10 MB na mobile, 19 MB na počítači) až po prvom rolovaní či dotyku,
  // aby nesúperili s fotkou zastávky (LCP) a návštevník, ktorý neroluje, ich nesťahoval
  var warm = false;
  function frames() {
    var i;
    loadPhotos(true);
    for (i = 0; i < names.length; i += 8) load(i);
    ends.forEach(function (e) { load(e); });
    if (saveData) return;
    for (i = 0; i < names.length; i++) if (!asked[i]) queue.push(i);
    pump();
  }
  function wake() {
    if (warm) return;
    warm = true; frames();
    ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (t) { window.removeEventListener(t, wake, true); });
  }
  ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (t) { window.addEventListener(t, wake, { capture: true, passive: true }); });
  function near(i) { var k; if (bmp[i]) return i; for (k = 1; k < names.length; k++) { if (bmp[i - k]) return i - k; if (bmp[i + k]) return i + k; } return -1; }
  function draw(i) {
    var n = near(i); if (n < 0 || n === last) return; last = n;
    cx.clearRect(0, 0, cv.width, cv.height); cx.drawImage(bmp[n], 0, 0, cv.width, cv.height);
    // vybledanie patrí obalu (plátno aj fotka spolu), aby sa pri ich výmene nezdvojilo
    var f = fade[n];
    if (f !== lastF) { lastF = f; pic.style.setProperty('--fade', f.toFixed(3)); }
  }
  // Zastávka sa mení vo chvíli, keď text ďalšej profesie začne vytláčať predchádzajúci
  var at = [];
  function measure() {
    at = steps.map(function (el) { return el.offsetTop + parseFloat(getComputedStyle(el).paddingTop) + parseFloat(getComputedStyle(el.firstElementChild).paddingTop); });
  }
  function read() {
    var y = (hdr ? hdr.offsetHeight : 52) - film.getBoundingClientRect().top, k = 0, n;
    for (n = 1; n < steps.length; n++) if (y >= at[n] - h * (w > NARROW ? 0.75 : 0.45)) k = n;
    goal = stops[k];
  }
  function tick(now) {
    var d = goal - cur, dt = then ? Math.min(50, now - then) / 1000 : 1 / 60; then = now; if (d) dir = d > 0 ? 1 : -1;
    // rovnomerné prehrávanie; pri preskočení viacerých zastávok rýchlejšie
    cur = still || Math.abs(d) <= FPS * dt ? goal : cur + dir * Math.max(FPS, Math.abs(d) * 1.5) * dt;
    if (cur !== goal) still_(-1);
    draw(Math.round(cur)); decode(); if (cur !== goal) requestAnimationFrame(tick); else { busy = false; then = 0; settle(); }
  }
  // Hlavička a farba lišty prehliadača sú modré, kým je pod hlavičkou úvod
  var metas = [].slice.call(document.querySelectorAll('meta[name="theme-color"]')), colors = metas.map(function (m) { return m.content; }), over = null;
  function head() {
    var on = film.getBoundingClientRect().bottom > (hdr ? hdr.offsetHeight : 52);
    if (on === over) return;
    over = on; document.documentElement.classList.toggle('rol-over', on);
    metas.forEach(function (m, i) { m.content = on ? '#1881fa' : colors[i]; });
  }
  function kick() { head(); read(); if (!busy) { busy = true; requestAnimationFrame(tick); } }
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
    film.style.setProperty('--hh', hh + 'px'); film.style.setProperty('--s', size + 'px'); film.style.setProperty('--h', h + 'px');
    measure();
    var wantSmall = w <= NARROW;
    if (wantSmall !== small || !started) { small = wantSmall; res = small ? 720 : 1080; started = true; start(); }
    var r = Math.min(2, window.devicePixelRatio || 1); cv.width = cv.height = Math.min(res, Math.round(size * r)); cx.imageSmoothingQuality = 'high'; last = -1; kick();
  }
  window.addEventListener('scroll', kick, { passive: true });
  new ResizeObserver(fit).observe(film);
  window.addEventListener('resize', fit);
  fit();
  if (window.scrollY > 0) wake(); // otvorené s kotvou nižšie na stránke
  window.__film = { stops: stops, steps: steps, state: function () { return { cur: cur, goal: goal, last: last, h: h, size: size, loaded: blob.filter(Boolean).length, warm: warm, photo: shown }; } };
})();
