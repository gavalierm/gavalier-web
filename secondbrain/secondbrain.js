/* secondbrain.gavalier.sk: príbeh pri rolovaní (scéna sa mení podľa kapitoly), záznamy brainu, „to je zle“, záložky boardu a terminál.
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
    const anchor = i === 0 ? step.querySelector('.actions') : step.querySelector('p');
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
  function showStep(st, step, instant) {
    if (instant) st.classList.add('is-instant');
    st.dataset.step = String(step);
    partsFor(st, step, instant);
    if (instant) { void st.offsetWidth; st.classList.remove('is-instant'); }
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
  let learned = false;
  const RECORDS = {
    memory: [`Kemp má 40 miest pre stany a${NB}12 chatiek.`, 'Sezóna trvá od mája do septembra.', 'Platby idú cez platobnú bránu e-shopu.'],
    decision: ['Chatka sa rezervuje najmenej na 2 noci.', 'Cenník 2027 platí od 1. marca.', 'Web bude aj po nemecky.'],
    skill: () => ['Pred zmenou cenníka skontroluj rezervácie, ktoré už sú zaplatené.'].concat(learned ? [`Nie testovací kľúč v${NB}ostrom režime, lebo brána vráti 401.`] : []),
    topic: ['Rezervácie na leto 2027', 'Cenník 2027', 'Web po nemecky'],
  };
  const recList = document.getElementById('records');
  let selKind = 'memory';
  function selectKind(k) {
    selKind = k;
    document.querySelectorAll('.kind').forEach((b) => { const on = b.dataset.kind === k; b.classList.toggle('is-sel', on); b.setAttribute('aria-pressed', on); });
    document.querySelectorAll('.orb').forEach((o) => o.classList.toggle('is-sel', o.dataset.kind === k));
    const r = RECORDS[k];
    recList.replaceChildren(...(typeof r === 'function' ? r() : r).map((t) => { const li = document.createElement('li'); li.textContent = t; return li; }));
  }
  document.querySelectorAll('.kind, .orb').forEach((el) => el.addEventListener('click', () => selectKind(el.dataset.kind)));
  selectKind('memory');

  /* učenie z chyby: „to je zle“ → skill → Skilly +1 (vo všetkých scénach) */
  const btn = document.getElementById('learnBtn');
  const out = document.getElementById('learned');
  const counts = [...document.querySelectorAll('.skill-count')];
  const skillOrbs = [...document.querySelectorAll('.orb[data-kind="skill"]')];
  const timers = [];
  const cls = (fn) => stages.forEach((s) => fn(s.classList));
  btn.addEventListener('click', () => {
    timers.splice(0).forEach(clearTimeout);
    if (learned || stage.classList.contains('is-said')) {
      learned = false;
      cls((c) => c.remove('is-said', 'is-written', 'is-learned'));
      counts.forEach((c) => { c.textContent = '1'; });
      out.textContent = '';
      btn.textContent = 'Povedať „to je zle“';
      if (selKind === 'skill') selectKind('skill');
      return;
    }
    const t = reduce ? 0.2 : 1;
    cls((c) => c.add('is-said'));
    out.textContent = 'Agent zapisuje skill…';
    timers.push(setTimeout(() => cls((c) => c.add('is-written')), 700 * t));
    timers.push(setTimeout(() => {
      cls((c) => c.add('is-learned'));
      learned = true;
      if (selKind === 'skill') selectKind('skill');
    }, 2600 * t));
    timers.push(setTimeout(() => {
      counts.forEach((c) => { c.textContent = '2'; });
      skillOrbs.forEach((o) => { o.classList.remove('is-bump'); void o.getBBox(); o.classList.add('is-bump'); });
      out.innerHTML = '<b>Skilly: 2.</b> Nabudúce si agent pred prepnutím brány skontroluje kľúč sám.';
      btn.textContent = 'Skúsiť znova';
    }, 3500 * t));
  });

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
