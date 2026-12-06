/**
 * Súhlas s cookies: Google Tag Manager (a s ním Google Analytics) sa načíta až po súhlase.
 * Bez voľby sa ukáže lišta dole; voľba sa pamätá v localStorage (gavalier-suhlas: ano | nie).
 * Pätička dostane tlačidlo „Nastavenia cookies“ (otvorí lištu znova) a odkaz na /ochrana-osobnych-udajov/.
 * Google Consent Mode: predvolene všetko zamietnuté, po súhlase iba analytics_storage (web nemá reklamy).
 * Lišta je pevne dole (neposúva obsah, CLS) a s malým textom, aby sa nestala prvkom LCP.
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
  function close() { if (bar) { bar.remove(); bar = null; } }

  var CSS = '' +
    '.suhlas{position:fixed;left:12px;right:12px;bottom:12px;z-index:90;max-width:560px;margin:0 auto;box-sizing:border-box;' +
    'padding:12px 14px;border:1px solid var(--theme-border-color-strong,var(--line-strong,rgba(0,0,0,.3)));border-radius:12px;' +
    'background:var(--theme-bg,var(--bg,#fff));color:var(--theme-text-primary,var(--ink,#0a0a0a));' +
    'box-shadow:0 4px 24px rgba(0,0,0,.18);font:400 14px/1.45 var(--font-primary,var(--sans,Manrope,-apple-system,"Segoe UI",Roboto,sans-serif))}' +
    '.suhlas p{margin:0 0 10px}.suhlas a{color:inherit;text-decoration:underline}' +
    '.suhlas__btns{display:flex;gap:8px;flex-wrap:wrap}' +
    '.suhlas__btn{flex:1 1 120px;min-height:40px;padding:8px 14px;border:1px solid currentColor;border-radius:999px;cursor:pointer;' +
    'font-weight:600;font-size:14px;line-height:1;font-family:inherit;background:var(--theme-text-primary,var(--ink,#0a0a0a));color:var(--theme-bg,var(--bg,#fff))}' +
    '.suhlas__btn:focus-visible,.suhlas-tlacidlo:focus-visible,.suhlas-odkaz:focus-visible{outline:2px solid var(--accent-ink,var(--color-primary,#007aff));outline-offset:2px}' +
    '.suhlas-paticka{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;margin:24px 0 0}' +
    '.suhlas-tlacidlo{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:8px 18px 8px 14px;border:1.5px solid var(--theme-text-primary,var(--ink,#0a0a0a));border-radius:999px;' +
    'background:transparent;color:var(--theme-text-primary,var(--ink,#0a0a0a));font-family:inherit;font-size:14px;font-weight:600;line-height:1;cursor:pointer;transition:background-color .2s ease,color .2s ease}' +
    '.suhlas-tlacidlo:hover{background:var(--theme-text-primary,var(--ink,#0a0a0a));color:var(--theme-bg,var(--bg,#fff))}' +
    '.suhlas-tlacidlo svg{width:18px;height:18px;flex:none}' +
    '.suhlas-odkaz{color:inherit;font-size:14px;text-decoration:underline;text-underline-offset:3px}';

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
    bar.innerHTML = '<p>Používam cookies Google Analytics, aby som videl, ktoré stránky ľudia čítajú. Bez vášho súhlasu ich nespustím. <a href="/ochrana-osobnych-udajov/">Ochrana údajov</a></p>' +
      '<div class="suhlas__btns"><button type="button" class="suhlas__btn" data-v="ano">Súhlasím</button>' +
      '<button type="button" class="suhlas__btn" data-v="nie">Nesúhlasím</button></div>';
    bar.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-v');
      if (v) choose(v);
    });
    document.body.appendChild(bar);
  }
  function footerLink() {
    var foot = document.querySelector('.site-footer .container');
    if (!foot) return;
    style();
    var p = document.createElement('p');
    p.className = 'suhlas-paticka';
    p.innerHTML = '<button type="button" class="suhlas-tlacidlo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.5A9 9 0 1 1 11.5 3a3 3 0 0 0 3.5 3.5 3 3 0 0 0 3.5 3.5 3 3 0 0 0 2.5 2.5z"/><circle cx="8.5" cy="10.5" r="1" fill="currentColor"/><circle cx="12.5" cy="15.5" r="1" fill="currentColor"/><circle cx="16.5" cy="13.5" r=".8" fill="currentColor"/></svg>Nastavenia cookies</button>' +
      '<a class="suhlas-odkaz" href="/ochrana-osobnych-udajov/">Ochrana osobných údajov</a>';
    p.firstChild.addEventListener('click', open);
    foot.appendChild(p);
  }

  var v = read();
  if (v === 'ano') load();
  function ready() { footerLink(); if (v !== 'ano' && v !== 'nie') open(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
