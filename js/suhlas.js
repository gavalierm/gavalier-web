/**
 * Súhlas s cookies: Google Tag Manager (a s ním Google Analytics) sa načíta až po súhlase.
 * Bez voľby sa ukáže lišta dole; voľba sa pamätá v localStorage (gavalier-suhlas: ano | nie).
 * Vpravo dole vedľa šípky „Hore“ (.back-to-top) je okrúhle tlačidlo „Nastavenia cookies“: ukáže sa spolu so šípkou
 * a otvorí lištu znova; lišta odkazuje na /ochrana-osobnych-udajov/. Pätička ostáva bez neho, aby nebralo pozornosť CTA.
 * Google Consent Mode: predvolene všetko zamietnuté, po súhlase iba analytics_storage (web nemá reklamy).
 * Lišta je pevne dole (neposúva obsah, CLS), výrazný čierny (v tmavej téme biely) blok s textom 18 px (operátor 2026-12-29: banner sa strácal v dizajne).
 */
(function () {
  'use strict';
  var KEY = 'gavalier-suhlas', GTM = 'GTM-NLJ2TNK3', loaded = false, bar = null;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* súkromné okno: voľba platí do zatvorenia stránky */ } }

  function load() {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    if (loaded) return;
    loaded = true;
    gtag('js', new Date());
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM;
    document.head.appendChild(s);
  }
  // Po odvolaní súhlasu: zastaviť meranie a zmazať cookies Google Analytics (_ga, _ga_*)
  function stop() {
    gtag('consent', 'update', { analytics_storage: 'denied' });
    // GA zapisuje cookie na najvyššiu doménu, ktorú smie (www.gavalier.sk → .gavalier.sk), preto všetky nadradené
    var parts = location.hostname.split('.'), domains = [''], i;
    for (i = 0; i < parts.length - 1; i++) domains.push('.' + parts.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga/.test(name)) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function choose(v) {
    write(v);
    if (v === 'ano') load(); else stop();
    close();
  }
  function close() { if (bar) { bar.remove(); bar = null; } place(); }

  var CSS = '' +
    /* výrazný blok: svetlá téma čierny s bielym textom, tmavá téma biely s čiernym (kontrast 21 : 1); na počítači vpravo dole, aby nezakrýval nadpis úvodu */
    '.suhlas{position:fixed;left:8px;right:8px;bottom:8px;z-index:90;max-width:680px;margin:0 auto;box-sizing:border-box;' +
    'padding:18px 18px 20px;border-radius:12px;background:#000;color:#fff;' +
    'box-shadow:0 8px 40px rgba(0,0,0,.45);font:400 18px/1.45 var(--font-primary,var(--sans,Manrope,-apple-system,"Segoe UI",Roboto,sans-serif))}' +
    '@media (min-width:900px){.suhlas{left:auto;right:32px;bottom:32px;width:520px;margin:0;padding:28px 32px 32px}}' +
    '.suhlas .suhlas__q{margin:0 0 8px;font-size:20px;font-weight:800;line-height:1.3}@media (min-width:900px){.suhlas .suhlas__q{font-size:24px}}' +
    '.suhlas p,.suhlas .suhlas__q{color:#fff}.suhlas p{margin:0 0 14px;font-size:18px}.suhlas a{color:#fff;text-decoration:underline}' +
    'body:has(.suhlas) .back-to-top{display:none}' +
    '.suhlas__btns{display:flex;gap:10px}' +
    '.suhlas__btn{flex:1 1 0;min-height:48px;padding:10px 12px;border:0;border-radius:999px;cursor:pointer;' +
    'font-weight:700;font-size:16px;line-height:1.1;font-family:inherit;background:#fff;color:#000}' +
    '[data-theme="dark"] .suhlas{background:#fff;color:#000}[data-theme="dark"] .suhlas p,[data-theme="dark"] .suhlas .suhlas__q,[data-theme="dark"] .suhlas a{color:#000}' +
    '[data-theme="dark"] .suhlas__btn{background:#000;color:#fff}[data-theme="dark"] .suhlas__btn:focus-visible,[data-theme="dark"] .suhlas a:focus-visible{outline-color:#000}' +
    '@media (min-width:900px){.suhlas__btn{min-height:52px;font-size:17px}}' +
    '.suhlas__btn:focus-visible,.suhlas a:focus-visible{outline:3px solid #fff;outline-offset:3px}' +
    /* rovnaký vzhľad a správanie ako a.back-to-top v utilities.css; s ňou stojí vľavo od nej */
    '.suhlas-plav{position:fixed;bottom:var(--space-7,2rem);right:var(--space-7,2rem);z-index:1000;width:48px;height:48px;padding:0;border:0;border-radius:999px;' +
    'background:var(--theme-text-primary,var(--ink,#0a0a0a));color:var(--theme-bg,var(--bg,#fff));display:flex;align-items:center;justify-content:center;cursor:pointer;' +
    'opacity:0;visibility:hidden;transform:translateY(20px);transition:opacity .15s ease,visibility .15s ease,transform .15s ease;-webkit-tap-highlight-color:transparent}' +
    '.suhlas-plav--vedla{right:calc(var(--space-7,2rem) + 60px)}' +
    '.suhlas-plav.show{opacity:1;visibility:visible;transform:translateY(0)}' +
    '@media (hover:hover) and (pointer:fine){.suhlas-plav.show:hover{transform:translateY(-3px);opacity:.9}}' +
    '.suhlas-plav:focus-visible{outline:2px solid var(--theme-text-primary,var(--ink,#0a0a0a));outline-offset:4px}' +
    '.suhlas-plav svg{width:22px;height:22px}';

  function style() {
    if (document.getElementById('suhlas-css')) return;
    var st = document.createElement('style');
    st.id = 'suhlas-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }
  function open() {
    if (bar) return;
    style();
    bar = document.createElement('div');
    bar.className = 'suhlas';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Súhlas s cookies');
    bar.innerHTML = '<p class="suhlas__q">Pomôžete mi zlepšiť tento web?</p><p>Cookies Google Analytics mi ukážu, čo je pre vás užitočné. <a href="/ochrana-osobnych-udajov/">Ochrana údajov</a></p>' +
      '<div class="suhlas__btns"><button type="button" class="suhlas__btn" data-v="ano">Povoliť</button>' +
      '<button type="button" class="suhlas__btn" data-v="nie">Nie, ďakujem</button></div>';
    bar.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-v');
      if (v) choose(v);
    });
    document.body.appendChild(bar);
  }
  // Okrúhle tlačidlo vpravo dole: ukáže sa po zrolovaní (rovnaký prah ako šípka „Hore“), skryté, kým je lišta otvorená
  var btn = null, limit = window.innerWidth <= 768 ? 200 : 400;
  function place() {
    if (!btn) return;
    btn.classList.toggle('show', !bar && (window.scrollY || window.pageYOffset) > limit);
  }
  function floatBtn() {
    style();
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'suhlas-plav' + (document.querySelector('.back-to-top') ? ' suhlas-plav--vedla' : '');
    btn.setAttribute('aria-label', 'Nastavenia cookies');
    btn.title = 'Nastavenia cookies';
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.5A9 9 0 1 1 11.5 3a3 3 0 0 0 3.5 3.5 3 3 0 0 0 3.5 3.5 3 3 0 0 0 2.5 2.5z"/><circle cx="8.5" cy="10.5" r="1" fill="currentColor"/><circle cx="12.5" cy="15.5" r="1" fill="currentColor"/><circle cx="16.5" cy="13.5" r=".8" fill="currentColor"/></svg>';
    btn.addEventListener('click', function () { open(); place(); });
    document.body.appendChild(btn);
    window.addEventListener('scroll', place, { passive: true });
    place();
  }

  var v = read();
  if (v === 'ano') load();
  function ready() { floatBtn(); if (v !== 'ano' && v !== 'nie') open(); place(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
