// Nápad je váš: striedanie nápadov (čiarky postupu), riešenia sa odkryjú postupne (D-0030, D-0031).
(() => {
  const S = [...document.querySelectorAll('.np-one')];
  const B = [...document.querySelectorAll('.np-bars button')];
  if (!S.length) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DUR = 500 + 3 * 700 + 5000;
  let k = 0, tm = [], seen = false;
  function show(n) {
    tm.forEach(clearTimeout); tm = []; k = n % S.length;
    S.forEach((o, i) => {
      const c = i === k;
      o.classList.toggle('is-cur', c);
      o.toggleAttribute('aria-hidden', !c);
      o.querySelector('.np-cta').tabIndex = c ? 0 : -1;
      o.querySelectorAll('li').forEach(l => l.classList.remove('is-on'));
    });
    B.forEach((b, i) => {
      const f = b.querySelector('i');
      f.style.transition = 'none'; f.style.width = i < k ? '100%' : '0';
      b.setAttribute('aria-current', i === k ? 'true' : 'false');
    });
    const L = [...S[k].querySelectorAll('li')], f = B[k].querySelector('i');
    if (still) { L.forEach(l => l.classList.add('is-on')); f.style.width = '100%'; return; }
    void f.offsetWidth; f.style.transition = 'width ' + DUR + 'ms linear'; f.style.width = '100%';
    L.forEach((l, i) => tm.push(setTimeout(() => l.classList.add('is-on'), 500 + i * 700)));
    tm.push(setTimeout(() => show(k + 1), DUR));
  }
  B.forEach((b, i) => b.addEventListener('click', () => show(i)));
  new IntersectionObserver((e, o) => {
    if (e[0].isIntersecting && !seen) { seen = true; show(0); o.disconnect(); }
  }, { threshold: 0.3 }).observe(S[0]);
})();
