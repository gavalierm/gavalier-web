/* secondbrain.gavalier.sk: príbeh pri rolovaní (scéna sa mení podľa kapitoly), záznamy brainu, záložky boardu a terminál.
   Dáta sú vymyslené (kemp pri jazere), rovnaký svet ako snímky boardu. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.getElementById('stage');
  const steps = [...document.querySelectorAll('.step')];
  const NB = ' ';

  /* mobil: každá kapitola dostane vlastnú kópiu scény pod textom (kapitola = obrazovka); id v kópii dostanú príponu */
  steps.forEach((step, i) => {
    const s = stage.cloneNode(true);
    s.removeAttribute('id');
    s.classList.remove('stage--main');
    s.classList.add('stage--inline');
    s.dataset.step = String(i);
    s.dataset.own = String(i);
    s.innerHTML = s.innerHTML.replace(/(id="|url\(#|href="#|aria-labelledby=")([A-Za-z0-9]+)/g, `$1$2-${i}`);
    const anchor = i === 0 ? step.querySelector('.actions') : step.querySelector('.sw') || step.querySelector('p');
    /* kapitoly 0 a 1 majú iba okno rozhovoru: na mobile scénu orež na okno, nech pod ním nie je prázdne miesto */
    if (i < 2) { const v = s.querySelector('svg'); v.setAttribute('viewBox', '0 120 480 380'); v.classList.add('stage__svg--crop'); }
    anchor.after(s);
  });
  const stages = [...document.querySelectorAll('.stage')];

  /* čiastočky: riadky session sa rozpadnú a zletia do gúľ brainu (v každej scéne vlastné) */
  const ORBS = {
    memory: { x: 125, y: 180, r: 58, c: '#00a888' },
    decision: { x: 355, y: 180, r: 58, c: '#338ced' },
    skill: { x: 125, y: 440, r: 48, c: '#e76624' },
    topic: { x: 355, y: 440, r: 52, c: '#c9529e' },
  };
  const kinds = Object.keys(ORBS);
  const SVGNS = 'http://www.w3.org/2000/svg';
  const ease = 'cubic-bezier(.2,.7,.2,1)';
  const place = (p, xy) => { p.el.style.transform = `translate(${xy[0].toFixed(1)}px, ${xy[1].toFixed(1)}px)`; };
  for (const st of stages) {
    const g = st.querySelector('.parts');
    st._parts = [];
    for (let i = 0; i < 64; i++) {
      const k = kinds[i % 4], o = ORBS[k];
      const a = Math.random() * Math.PI * 2, d = 200 + Math.random() * 90;
      const ia = Math.random() * Math.PI * 2, id = Math.random() * o.r * 0.75;
      const el = document.createElementNS(SVGNS, 'circle');
      el.setAttribute('r', (1.8 + Math.random() * 1.8).toFixed(1));
      el.style.opacity = 0;
      g.appendChild(el);
      const p = {
        el, k,
        o: [30 + Math.random() * 330, 117 + (i % 6) * 44 + (Math.random() * 6 - 3)],
        s: [Math.max(-10, Math.min(490, 240 + Math.cos(a) * d)), Math.max(10, Math.min(610, 290 + Math.sin(a) * d * 1.1))],
        t: [o.x + Math.cos(ia) * id, o.y + Math.sin(ia) * id],
        d: Math.round(Math.random() * 380),
      };
      place(p, p.o);
      st._parts.push(p);
    }
  }

  function partsFor(st, step, instant) {
    for (const p of st._parts) {
      const tr = (t) => { p.el.style.transition = instant ? 'none' : t; };
      if (step <= 0) {
        tr(`transform 1s ${ease}, opacity .4s`);
        place(p, p.o); p.el.style.opacity = 0;
      } else if (step === 1) {
        tr(`transform 1.6s ${ease} ${p.d}ms, opacity .5s ${p.d}ms, fill .6s`);
        place(p, p.s); p.el.style.opacity = 0.55; p.el.style.fill = '#7d93a7';
      } else if (step === 2) {
        tr(`transform 1.2s ${ease} ${p.d}ms, opacity .7s ${p.d + 1100}ms, fill .8s ${p.d}ms`);
        place(p, p.t); p.el.style.fill = ORBS[p.k].c; p.el.style.opacity = 0;
      } else {
        tr('opacity .4s');
        p.el.style.opacity = 0;
      }
    }
  }
  /* úvod (hero): rozhovor sa zmení na brain. Okno sa rozpadne na čiastočky, z nich sa poskladajú guľe brainu ako v boarde (Mozog),
     rozhodnutie vletí do gule Rozhodnutia a lúč ho prenesie do druhého okna „počítač doma“, kde agent odpovie správne. Ide dokola.
     Zdroj: obrazovka Mozog v brain boarde (guľe Pamäť, Rozhodnutia, Skilly, Témy); operátor 2026-12-14: „Do hero musi ist nejaka putava animacia! Musi to mat wow efekt“. */
  const HERO = [
    { l: 'Pamäť', x: 80, y: 150, r: 34, c: '#00a888', n: '3' },
    { l: 'Rozhodnutia', x: 205, y: 118, r: 46, c: '#338ced', n: '2', n2: '3' },
    { l: 'Skilly', x: 320, y: 165, r: 30, c: '#e76624', n: '1' },
    { l: 'Témy', x: 415, y: 128, r: 34, c: '#c9529e', n: '3' },
  ];
  const mk = (tag, at, parent) => { const e = document.createElementNS(SVGNS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
  function heroInit(st) {
    const sc = st.querySelector('.sc0');
    if (!sc) return null;
    const chat = mk('g', { class: 'hx-chat' });
    while (sc.firstChild) chat.appendChild(sc.firstChild);
    sc.appendChild(chat);
    const lines = [...chat.querySelectorAll('.chat .ln')];
    const caret = chat.querySelector('.caret');
    const cw = mk('g', {}, caret.parentNode); cw.appendChild(caret);
    const fx = mk('g', { class: 'hx', 'aria-hidden': 'true' }, sc);
    const hl = mk('rect', { x: 20, y: 100, width: 440, height: 110, rx: 4, class: 'hx-hl' }, fx);
    const parts = [];
    for (let i = 0; i < 84; i++) {
      const o = HERO[i % 4], a = Math.random() * Math.PI * 2, d = Math.random() * o.r * 0.7;
      parts.push({ el: mk('circle', { r: (1.6 + Math.random() * 2).toFixed(1), fill: o.c, class: 'hx-p' }, fx),
        s: [30 + Math.random() * 420, 100 + Math.random() * 270], t: [o.x + Math.cos(a) * d, o.y + Math.sin(a) * d], d: Math.round(Math.random() * 450) });
    }
    const orbs = HERO.map((o) => {
      const g = mk('g', { transform: `translate(${o.x} ${o.y})` }, fx);
      const s = mk('g', { class: 'hx-orb' }, g);
      const glow = mk('circle', { r: o.r + 14, fill: o.c, class: 'hx-glow' }, s);
      mk('circle', { r: o.r, class: 'hx-body', stroke: o.c }, s);
      const n1 = mk('text', { y: o.r * 0.3, class: 'hx-n', 'font-size': Math.round(o.r * 0.85) }, s); n1.textContent = o.n;
      let n2 = null;
      if (o.n2) { n2 = mk('text', { y: o.r * 0.3, class: 'hx-n', 'font-size': Math.round(o.r * 0.85) }, s); n2.textContent = o.n2; }
      const lab = mk('text', { y: -o.r - 12, class: 'hx-l', fill: o.c }, s); lab.textContent = o.l;
      return { s, glow, n1, n2, lab };
    });
    const spark = mk('circle', { r: 7, class: 'hx-spark' }, fx);
    const beam = mk('line', { x1: 205, y1: 166, x2: 240, y2: 290, class: 'hx-beam' }, fx);
    const w2 = mk('g', { class: 'hx-w2' }, fx);
    mk('rect', { class: 'win', x: 40, y: 290, width: 400, height: 112, rx: 6 }, w2);
    mk('line', { class: 'win__bar', x1: 40, y1: 322, x2: 440, y2: 322 }, w2);
    const head = mk('text', { class: 'mono t3', x: 58, y: 312 }, w2); head.textContent = 'claude · počítač doma';
    const l1 = mk('text', { class: 'ln hx-ln', x: 58, y: 352 }, w2);
    l1.innerHTML = '<tspan class="who">vy ›</tspan> Môžu si hostia opiecť špekáčky?';
    const l2 = mk('text', { class: 'ln hx-ln', x: 58, y: 384 }, w2);
    l2.innerHTML = '<tspan class="who who--a">agent ›</tspan> Áno, ale iba v ohnisku pri jazere.';
    return { chat, lines, cw, hl, parts, orbs, spark, beam, w2, l1, l2, anims: [] };
  }
  const CYCLE = 15200;
  function heroCycle(h) {
    h.anims.forEach((a) => a.cancel());
    const A = (el, kf, o) => { h.anims.push(el.animate(kf, { fill: 'both', easing: 'cubic-bezier(.2,.7,.2,1)', ...o })); };
    const out = { delay: 14500, duration: 600, fill: 'forwards' };
    // 1 rozhovor
    h.lines.forEach((l, i) => A(l, [{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }], { delay: [300, 1000, 1800, 2500][i] || 2500, duration: 500 }));
    A(h.cw, [{ opacity: 0 }, { opacity: 1 }], { delay: 3300, duration: 300 });
    // 2 rozhodnutie sa rozsvieti, okno sa rozpadne
    A(h.hl, [{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { delay: 4800, duration: 1500 });
    A(h.chat, [{ opacity: 1 }, { opacity: 0, offset: 0.05 }, { opacity: 0, offset: 0.97 }, { opacity: 1 }], { delay: 6000, duration: CYCLE - 6000 - 50, easing: 'linear' });
    for (const p of h.parts) {
      A(p.el, [{ transform: `translate(${p.s[0]}px, ${p.s[1]}px)`, opacity: 0 }, { opacity: 0.9, offset: 0.1 },
        { transform: `translate(${p.t[0]}px, ${p.t[1]}px)`, opacity: 0.9, offset: 0.85 }, { transform: `translate(${p.t[0]}px, ${p.t[1]}px)`, opacity: 0 }], { delay: 6000 + p.d, duration: 1500 });
    }
    // 3 guľe brainu, rozhodnutie vletí do Rozhodnutí
    h.orbs.forEach((o, i) => {
      A(o.s, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }], { delay: 6900 + i * 90, duration: 700 });
      A(o.s, [{ opacity: 1 }, { opacity: 0 }], out);
    });
    A(h.spark, [{ transform: 'translate(300px, 150px) scale(0)', opacity: 0 }, { transform: 'translate(300px, 150px) scale(1)', opacity: 1, offset: 0.25 },
      { transform: 'translate(300px, 150px) scale(1)', opacity: 1, offset: 0.45 }, { transform: 'translate(205px, 118px) scale(.6)', opacity: 1, offset: 0.97 }, { transform: 'translate(205px, 118px) scale(0)', opacity: 0 }], { delay: 5000, duration: 2800 });
    const dec = h.orbs[1];
    A(dec.glow, [{ transform: 'scale(1)', opacity: 0.18 }, { transform: 'scale(1.45)', opacity: 0.5, offset: 0.35 }, { transform: 'scale(1)', opacity: 0.18 }], { delay: 7800, duration: 1000 });
    A(dec.n1, [{ opacity: 1 }, { opacity: 0 }], { delay: 7800, duration: 200 });
    A(dec.n2, [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { delay: 7900, duration: 350 });
    // 4 druhé okno a lúč
    A(h.w2, [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { delay: 8800, duration: 600 });
    A(h.w2, [{ opacity: 1 }, { opacity: 0 }], out);
    A(h.beam, [{ strokeDashoffset: 140, opacity: 1 }, { strokeDashoffset: 0, opacity: 1, offset: 0.6 }, { strokeDashoffset: 0, opacity: 0 }], { delay: 9400, duration: 1600 });
    A(h.spark, [{ transform: 'translate(205px, 166px) scale(.7)', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: 'translate(240px, 290px) scale(.7)', opacity: 1, offset: 0.9 }, { transform: 'translate(240px, 290px) scale(0)', opacity: 0 }], { delay: 9400, duration: 900, fill: 'forwards' });
    A(h.l1, [{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }], { delay: 10300, duration: 500 });
    A(h.l2, [{ opacity: 0, transform: 'translateX(-8px)' }, { opacity: 1, transform: 'none' }], { delay: 11300, duration: 500 });
  }
  if (!reduce) {
    for (const st of stages) {
      const h = heroInit(st);
      if (!h) continue;
      heroCycle(h);
      setInterval(() => { if (!document.hidden) heroCycle(h); }, CYCLE);
    }
  }

  /* kapitoly 3–6: prepínač „Zapnúť second brain“ (CTA). Najprv sa prehrá verzia bez second brainu, potom prepínač pulzuje (data-auto v scéne); zapnutý ukáže verziu s ním */
  const mobile = matchMedia('(max-width: 900px)');
  const ctl = (i) => (mobile.matches ? steps[i].querySelector('.stage--inline') : stage);
  const sw = (i) => steps[i] && steps[i].querySelector('.sw');
  function setMode(st, i, m) {
    st.dataset.mode = m;
    const b = sw(i);
    if (b && ctl(i) === st) { b.setAttribute('aria-checked', String(m === 'b')); b.classList.remove('is-ready'); }
  }
  function play(st, i) {
    clearTimeout(st._auto);
    setMode(st, i, 'a');
    const sc = st.querySelector('.sc' + i);
    if (sc && sc.dataset.auto) st._auto = setTimeout(() => { const b = sw(i); if (b && ctl(i) === st && st.dataset.mode === 'a') b.classList.add('is-ready'); }, +sc.dataset.auto * 1000);
  }
  steps.forEach((step, i) => { const b = sw(i); if (b) b.addEventListener('click', () => {
    const st = ctl(i);
    clearTimeout(st._auto);
    if (st.dataset.step !== String(i)) showStep(st, i, true);
    setMode(st, i, b.getAttribute('aria-checked') === 'true' ? 'a' : 'b');
  }); });

  function showStep(st, step, instant) {
    if (instant) st.classList.add('is-instant');
    st.dataset.step = String(step);
    partsFor(st, step, instant);
    if (instant) { void st.offsetWidth; st.classList.remove('is-instant'); }
    else play(st, step);
  }

  /* počítač: jedna scéna vedľa textu, kapitola podľa rolovania (rozhoduje stred kroku) */
  let cur = -1;
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      let idx = 0;
      steps.forEach((s, j) => { const r = s.getBoundingClientRect(); if (r.top + r.height / 2 < innerHeight * 0.72) idx = j; });
      if (idx === cur) return;
      cur = idx;
      steps.forEach((s, j) => s.classList.toggle('is-active', j === idx));
      showStep(stage, idx);
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* mobil: scéna kapitoly prejde z predošlého stavu do svojho, keď je na obrazovke; po odchode sa vráti, aby sa prehrala znova */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((en) => {
      for (const e of en) {
        const st = e.target, own = +st.dataset.own;
        if (own === 0) continue;
        if (e.isIntersecting && e.intersectionRatio >= 0.45) {
          if (st._shown) continue;
          st._shown = true;
          showStep(st, own - 1, true);
          requestAnimationFrame(() => requestAnimationFrame(() => showStep(st, own)));
        } else if (!e.isIntersecting) {
          st._shown = false;
        }
      }
    }, { threshold: [0, 0.45] });
    stages.filter((s) => s.classList.contains('stage--inline')).forEach((s) => io.observe(s));
  }

  /* záznamy brainu: guľa alebo tlačidlo druhu ukáže príklady */
  const RECORDS = {
    memory: [`Kemp má 40 miest pre stany a${NB}12 chatiek.`, 'Sezóna trvá od mája do septembra.', 'Hosťom vždy vykáme.'],
    decision: ['Od sezóny 2027 oheň iba v ohnisku: pri stane chytila tráva.', 'Platba vopred od apríla: traja hostia neprišli a nezaplatili.', 'Cenník 2027 platí od 1. marca.'],
    skill: ['Pred zmenou cenníka skontroluj rezervácie, ktoré už sú zaplatené.'],
    topic: ['Cenník 2027', 'Fotky nových chatiek', 'Rezervácie na leto 2027'],
  };
  const recList = document.getElementById('records');
  function selectKind(k) {
    document.querySelectorAll('.kind').forEach((b) => { const on = b.dataset.kind === k; b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', on); });
    document.querySelectorAll('.orb').forEach((o) => o.classList.toggle('is-sel', o.dataset.kind === k));
    recList.replaceChildren(...RECORDS[k].map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
  }
  document.querySelectorAll('.kind, .orb').forEach((el) => el.addEventListener('click', () => selectKind(el.dataset.kind)));
  selectKind('memory');

  /* záložky brain boardu */
  const tabs = [...document.querySelectorAll('.tab')];
  const img = document.getElementById('boardImg');
  const cap = document.getElementById('boardCap');
  function show(tab) {
    tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    const d = tab.dataset;
    if (img.getAttribute('src') === d.img) return;
    img.classList.add('is-swap');
    const next = new Image();
    next.onload = () => {
      img.src = d.img; img.width = +d.w; img.height = +d.h; img.alt = d.alt;
      cap.innerHTML = d.cap;
      requestAnimationFrame(() => img.classList.remove('is-swap'));
    };
    next.src = d.img;
  }
  tabs.forEach((t, i) => {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener('click', () => show(t));
    t.addEventListener('mouseenter', () => { new Image().src = t.dataset.img; }, { once: true });
    t.addEventListener('keydown', (e) => {
      const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!dir) return;
      const n = tabs[(i + dir + tabs.length) % tabs.length];
      n.focus(); show(n);
    });
  });

  /* terminál: príkazy sa napíšu, keď ho uvidíte; kopírovanie celého postupu */
  const cmds = [...document.querySelectorAll('#termBody .cmd')];
  const full = cmds.map((c) => c.textContent);
  document.getElementById('copyBtn').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(full.join('\n')); b.textContent = 'Skopírované'; b.classList.add('is-done'); }
    catch { b.textContent = 'Označte text a skopírujte'; }
    setTimeout(() => { b.textContent = 'Kopírovať'; b.classList.remove('is-done'); }, 2200);
  });
  if (!reduce && 'IntersectionObserver' in window) {
    cmds.forEach((c) => { c.textContent = ''; });
    const io = new IntersectionObserver((en) => {
      if (!en.some((x) => x.isIntersecting)) return;
      io.disconnect();
      let li = 0, ci = 0;
      const tick = () => {
        if (li >= cmds.length) return;
        const c = cmds[li];
        c.classList.add('is-typing');
        ci += 3;
        c.textContent = full[li].slice(0, ci);
        if (ci >= full[li].length) { c.classList.remove('is-typing'); li++; ci = 0; setTimeout(tick, 350); }
        else setTimeout(tick, 16);
      };
      tick();
    }, { threshold: 0.5 });
    io.observe(document.querySelector('.term'));
  }
})();
