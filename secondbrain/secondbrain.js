/* secondbrain.gavalier.sk: príbeh pri rolovaní (scéna sa mení podľa kapitoly), záznamy brainu, „to je zle“, záložky boardu a terminál.
   Dáta sú vymyslené (kemp pri jazere), rovnaký svet ako snímky boardu. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.getElementById('stage');
  const steps = [...document.querySelectorAll('.step')];
  const NB = ' ';

  /* čiastočky: riadky session sa rozpadnú a zletia do gúľ brainu */
  const ORBS = {
    memory: { x: 175, y: 175, r: 62, c: '#00a888' },
    decision: { x: 465, y: 175, r: 62, c: '#338ced' },
    skill: { x: 175, y: 430, r: 50, c: '#e76624' },
    topic: { x: 465, y: 430, r: 56, c: '#c9529e' },
  };
  const kinds = Object.keys(ORBS);
  const partsG = document.getElementById('parts');
  const SVGNS = 'http://www.w3.org/2000/svg';
  const parts = [];
  for (let i = 0; i < 64; i++) {
    const k = kinds[i % 4], o = ORBS[k];
    const line = i % 6;
    const a = Math.random() * Math.PI * 2, d = 230 + Math.random() * 110;
    const ia = Math.random() * Math.PI * 2, id = Math.random() * o.r * 0.75;
    const el = document.createElementNS(SVGNS, 'circle');
    el.setAttribute('r', (1.6 + Math.random() * 1.6).toFixed(1));
    el.style.opacity = 0;
    partsG.appendChild(el);
    parts.push({
      el, k,
      o: [92 + Math.random() * 330, 145 + line * 40 + (Math.random() * 6 - 3)],
      s: [Math.max(-10, Math.min(650, 320 + Math.cos(a) * d)), Math.max(10, Math.min(590, 280 + Math.sin(a) * d * 0.85))],
      t: [o.x + Math.cos(ia) * id, o.y + Math.sin(ia) * id],
      d: Math.round(Math.random() * 380),
    });
  }
  const place = (p, xy) => { p.el.style.transform = `translate(${xy[0].toFixed(1)}px, ${xy[1].toFixed(1)}px)`; };
  parts.forEach((p) => place(p, p.o));

  function partsFor(step) {
    for (const p of parts) {
      const ease = 'cubic-bezier(.2,.7,.2,1)';
      if (step === 0) {
        p.el.style.transition = `transform 1s ${ease}, opacity .4s`;
        place(p, p.o); p.el.style.opacity = 0;
      } else if (step === 1) {
        p.el.style.transition = `transform 1.6s ${ease} ${p.d}ms, opacity .5s ${p.d}ms, fill .6s`;
        place(p, p.s); p.el.style.opacity = 0.55; p.el.style.fill = '#7d93a7';
      } else if (step === 2) {
        p.el.style.transition = `transform 1.2s ${ease} ${p.d}ms, opacity .7s ${p.d + 1100}ms, fill .8s ${p.d}ms`;
        place(p, p.t); p.el.style.fill = ORBS[p.k].c; p.el.style.opacity = 0;
      } else {
        p.el.style.transition = 'opacity .4s';
        p.el.style.opacity = 0;
      }
    }
  }

  /* kapitola podľa rolovania: aktívna je posledná, ktorej vrch prešiel čiarou */
  let cur = -1;
  function setStep(i) {
    cur = i;
    stage.dataset.step = String(i);
    steps.forEach((s, j) => s.classList.toggle('is-active', j === i));
    partsFor(i);
  }
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const mobile = matchMedia('(max-width: 900px)').matches;
      /* mobil: text kapitoly je hore v kroku, stačí jeho vrch; počítač: text je v strede kroku, rozhoduje stred */
      let idx = 0;
      steps.forEach((s, j) => { const r = s.getBoundingClientRect(); if ((mobile ? r.top : r.top + r.height / 2) < innerHeight * (mobile ? 0.8 : 0.72)) idx = j; });
      if (idx !== cur) setStep(idx);
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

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

  /* učenie z chyby: „to je zle“ → skill → Skilly +1 */
  const btn = document.getElementById('learnBtn');
  const out = document.getElementById('learned');
  const count = document.getElementById('skillCount');
  const skillOrb = document.querySelector('.orb[data-kind="skill"]');
  const timers = [];
  btn.addEventListener('click', () => {
    timers.splice(0).forEach(clearTimeout);
    if (learned || stage.classList.contains('is-said')) {
      learned = false;
      stage.classList.remove('is-said', 'is-written', 'is-learned');
      count.textContent = '1';
      out.textContent = '';
      btn.textContent = 'Povedať „to je zle“';
      if (selKind === 'skill') selectKind('skill');
      return;
    }
    const t = reduce ? 0.2 : 1;
    stage.classList.add('is-said');
    out.textContent = 'Agent zapisuje skill…';
    timers.push(setTimeout(() => stage.classList.add('is-written'), 700 * t));
    timers.push(setTimeout(() => {
      stage.classList.add('is-learned');
      learned = true;
      if (selKind === 'skill') selectKind('skill');
    }, 2600 * t));
    timers.push(setTimeout(() => {
      count.textContent = '2';
      skillOrb.classList.remove('is-bump'); void skillOrb.getBBox(); skillOrb.classList.add('is-bump');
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
