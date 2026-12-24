/* www.gavalier.sk/druhy-mozog/: príbeh pri rolovaní (scéna sa mení podľa kapitoly), záznamy brainu, záložky boardu a terminál.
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
    /* úvod: na mobile je animácia hlavné hero, ide nad nadpis (operátor 2026-12-14: ľudia videli blok textu a preskrolovali) */
    /* kapitoly 0 a 1 majú iba okno rozhovoru: na mobile scénu orež na okno, nech pod ním nie je prázdne miesto */
    if (i < 2) { const v = s.querySelector('svg'); v.setAttribute('viewBox', '0 120 480 380'); v.classList.add('stage__svg--crop'); }
    if (i === 0 && !reduce) step.querySelector('h1').before(s); else anchor.after(s);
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
  /* úvod (hero): sieť agentov okolo brainu. Hneď po načítaní: brain v strede, okolo krúžia guľe (Pamäť, Rozhodnutia, Skilly, Témy
     ako v boarde Mozog), záznamy ako samostatné boxy sa objavia a vletia dnu (každý +1); každé 3 s jedno okno (notebook, počítač doma, kolega) pošle pokyn, impulz preletí cez brain
     do ostatných okien a agenti tam hneď odpovedia, že ho poznajú. Operátor 2026-12-14: animácia má byť hlavné hero, rýchla a pútavá. */
  const mk = (tag, at, parent) => { const e = document.createElementNS(SVGNS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
  const CORE = [240, 215];
  const DEV = [
    { h: 'claude · notebook', x: 10, y: 30, a: [120, 96] },
    { h: 'claude · počítač doma', x: 250, y: 30, a: [360, 96] },
    { h: 'claude · kolega', x: 130, y: 338, a: [240, 338] },
  ];
  const PH = [
    { src: 0, say: 'Oheň iba v ohnisku.', rep: 'Viem, iba v ohnisku.' },
    { src: 1, say: 'Platba vopred.', rep: 'Viem, platba vopred.' },
    { src: 2, say: 'Nový cenník 2027.', rep: 'Viem, nový cenník.' },
  ];
  const ORBC = ['#00a888', '#338ced', '#e76624', '#c9529e'];
  function heroInit(st) {
    const sc = st.querySelector('.sc0');
    if (!sc) return null;
    for (const c of [...sc.children]) c.style.display = 'none';
    const fx = mk('g', { class: 'hx', 'aria-hidden': 'true' }, sc);
    /* čiara končí na okraji brainu (r 56), nie v strede: inak prechádza cez číslo */
    const edge = (p) => { const dx = CORE[0] - p[0], dy = CORE[1] - p[1], l = Math.hypot(dx, dy); return [CORE[0] - dx / l * 56, CORE[1] - dy / l * 56]; };
    const links = DEV.map((d) => { const e = edge(d.a); return mk('line', { x1: d.a[0], y1: d.a[1], x2: e[0].toFixed(1), y2: e[1].toFixed(1), class: 'hx-link' }, fx); });
    const og = mk('g', { transform: `translate(${CORE[0]} ${CORE[1]})` }, fx);
    const orbit = mk('g', { class: 'hx-orbit' }, og);
    ORBC.forEach((c, i) => {
      const an = i * Math.PI / 2, x = Math.cos(an) * 92, y = Math.sin(an) * 78;
      mk('circle', { cx: x, cy: y, r: 22, fill: c, class: 'hx-oglow' }, orbit);
      mk('circle', { cx: x, cy: y, r: 13, class: 'hx-obody', stroke: c }, orbit);
    });
    mk('ellipse', { rx: 92, ry: 78, class: 'hx-ring' }, og);
    const core = mk('g', { class: 'hx-core' }, og);
    mk('circle', { r: 74, class: 'hx-cglow' }, core);
    mk('circle', { r: 54, class: 'hx-cbody' }, core);
    const lab = mk('text', { y: -16, class: 'hx-clab' }, core); lab.textContent = 'brain';
    /* počet záznamov: veľkosť skutočného brainu po šiestich týždňoch práce (Forestshop 2026-12-14: 363 záznamov, 6 957 zmien) */
    const num = mk('text', { y: 18, class: 'hx-cnum' }, core); num.textContent = '362';
    const sub = mk('text', { y: 38, class: 'hx-clab hx-csub' }, core); sub.textContent = 'záznamov';
    const devs = DEV.map((d) => {
      const g = mk('g', { class: 'hx-dev' }, fx);
      const box = mk('rect', { class: 'win hx-win', x: d.x, y: d.y, width: 220, height: 66, rx: 6 }, g);
      mk('line', { class: 'win__bar', x1: d.x, y1: d.y + 30, x2: d.x + 220, y2: d.y + 30 }, g);
      const t = mk('text', { class: 'mono t3 hx-dh', x: d.x + 14, y: d.y + 20 }, g); t.textContent = d.h;
      const msg = mk('text', { class: 'hx-msg', x: d.x + 14, y: d.y + 53 }, g);
      return { g, box, msg };
    });
    const pulses = [0, 1, 2].map(() => mk('circle', { r: 6, class: 'hx-spark' }, fx));
    return { fx, og, links, core, num, devs, pulses, anims: [], tm: [], n: 362, first: true };
  }
  /* záznamy, ktoré plnia brain: vymyslený kemp z príbehu kapitol (operátor 2026-12-14: boxy sa objavia a zmiznú, akoby sa brain plnil) */
  const RECS = [
    [0, '40 miest pre stany'], [1, 'Oheň iba v ohnisku'], [3, 'Fotky nových chatiek'], [0, '12 chatiek pri jazere'],
    [1, 'Platba vopred'], [2, 'Postup: zmena cenníka'], [0, 'Sezóna máj až september'], [3, 'Rezervácie leto 2027'],
    [1, 'Cenník od 1. marca'], [0, 'Hosťom vykáme'], [2, 'Kontrola rezervácií'], [3, 'Cenník 2027'], [1, 'Tichý čas od 22:00'],
  ];
  const KIND = ['pamäť', 'rozhodnutie', 'skill', 'téma'];
  let recI = 0;
  function box(h, slot, delay) {
    const [k, txt] = RECS[recI++ % RECS.length], c = ORBC[k];
    const g = mk('g', { class: 'hx-rec' });
    h.fx.insertBefore(g, h.og); /* pod brainom: box zmizne v ňom, neprekryje číslo */
    const r = mk('rect', { y: -21, height: 42, rx: 4, class: 'hx-rbox', stroke: c }, g);
    const l = mk('text', { y: -5, class: 'hx-rk', style: `fill:${c}` }, g); l.textContent = KIND[k];
    const t = mk('text', { y: 12, class: 'hx-rt' }, g); t.textContent = txt;
    let w = 0;
    try { w = Math.max(l.getComputedTextLength(), t.getComputedTextLength()); } catch (e) { /* skrytá scéna */ }
    w = Math.ceil(w || txt.length * 7) + 20;
    r.setAttribute('x', -w / 2); r.setAttribute('width', w); l.setAttribute('x', -w / 2 + 10); t.setAttribute('x', -w / 2 + 10);
    /* ľavý alebo pravý okraj, horný alebo dolný rad: dva boxy naraz sa neprekryjú ani nezakryjú okná */
    const left = slot % 2 === 0, x = left ? 8 + w / 2 + Math.random() * 14 : 472 - w / 2 - Math.random() * 14;
    const y = (Math.floor(slot / 2) % 2 ? 282 : 150) + (Math.random() * 20 - 10);
    const a = g.animate([
      { transform: `translate(${x}px, ${y}px) scale(.7)`, opacity: 0 },
      { transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1, offset: 0.16 },
      { transform: `translate(${x}px, ${y}px) scale(1)`, opacity: 1, offset: 0.62 },
      { transform: `translate(${CORE[0]}px, ${CORE[1]}px) scale(.12)`, opacity: 0.2 }],
    { delay, duration: 1800, easing: 'cubic-bezier(.55,0,.35,1)', fill: 'both' });
    a.onfinish = a.oncancel = () => g.remove();
    h.anims.push(a);
  }
  const CYCLE = 9000;
  const E = 'cubic-bezier(.2,.7,.2,1)';
  function say(h, i, who, txt) {
    const m = h.devs[i].msg;
    m.innerHTML = `<tspan class="who${who === 'agent' ? ' who--a' : ''}">${who} ›</tspan> ${txt}`;
    m.animate([{ opacity: 0, transform: 'translateX(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: E, fill: 'both' });
  }
  function fly(h, k, from, to, delay) {
    h.anims.push(h.pulses[k].animate([{ transform: `translate(${from[0]}px, ${from[1]}px) scale(.4)`, opacity: 0 }, { opacity: 1, offset: 0.15 },
      { transform: `translate(${to[0]}px, ${to[1]}px) scale(1)`, opacity: 1, offset: 0.9 }, { transform: `translate(${to[0]}px, ${to[1]}px) scale(0)`, opacity: 0 }],
      { delay, duration: 560, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'backwards' }));
  }
  function heroCycle(h) {
    h.tm.forEach(clearTimeout); h.tm = []; h.anims.forEach((a) => a.cancel()); h.anims = [];
    const T = (ms, f) => h.tm.push(setTimeout(f, ms));
    if (h.first) {
      h.first = false;
      h.core.animate([{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 700, easing: E, fill: 'backwards' });
      h.devs.forEach((d, i) => d.g.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { delay: 200 + i * 120, duration: 500, easing: E, fill: 'backwards' }));
    }
    /* boxy: každých 560 ms nový, posledný dorazí pred koncom cyklu; každý pridá brainu jeden záznam (počet sa nevracia) */
    for (let i = 0; i < 13; i++) {
      const d = 200 + i * 560;
      box(h, i, d);
      T(d + 1700, () => { h.n += 1; h.num.textContent = String(h.n); h.core.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 300, easing: E }); });
    }
    PH.forEach((ph, p) => {
      const b = 600 + p * 3000, others = [0, 1, 2].filter((i) => i !== ph.src);
      T(b, () => { say(h, ph.src, 'vy', ph.say); h.devs[ph.src].box.animate([{ stroke: '#35d0ff' }, { stroke: '#35d0ff', offset: 0.6 }, { stroke: '#24394d' }], { duration: 1400 }); });
      fly(h, 0, DEV[ph.src].a, CORE, b + 350);
      T(b + 900, () => {
        h.n += 1; h.num.textContent = String(h.n);
        h.core.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)', offset: 0.35 }, { transform: 'scale(1)' }], { duration: 450, easing: E });
        h.links[ph.src].animate([{ opacity: 1 }, { opacity: 0.25 }], { duration: 700 });
      });
      others.forEach((o, k) => { fly(h, k + 1, CORE, DEV[o].a, b + 950); });
      T(b + 1500, () => others.forEach((o) => { say(h, o, 'agent', ph.rep); h.links[o].animate([{ opacity: 1 }, { opacity: 0.25 }], { duration: 700 }); }));
    });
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
