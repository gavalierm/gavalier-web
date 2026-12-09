/**
 * Site Navigation
 * - mobil: hamburger + celoobrazovkový panel (#siteNav)
 * - desktop: odkazy v hlavičke (.site-menu), bez rozbaľovania
 * Standalone (no ES module) so it works on file:// origin too.
 */
(function () {
  'use strict';

  var DESKTOP = window.matchMedia ? window.matchMedia('(min-width: 1024px)') : null;

  /* ---------- Mobilný panel ---------- */
  var toggle = document.getElementById('menuToggle');
  var nav = document.getElementById('siteNav');
  var isOpen = false;

  function open() {
    if (isOpen) return;
    isOpen = true;
    nav.hidden = false;
    // force reflow so the transition runs from the hidden state
    void nav.offsetWidth;
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Zavrieť menu');
    document.body.classList.add('nav-open');
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Otvoriť menu');
    document.body.classList.remove('nav-open');

    var done = function () {
      if (!isOpen) nav.hidden = true;
      nav.removeEventListener('transitionend', done);
    };
    nav.addEventListener('transitionend', done);
    // fallback when transitions are disabled (reduced motion)
    setTimeout(done, 300);
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      if (isOpen) { close(); } else { open(); }
    });

    // Odkaz v paneli: nechaj skok prebehnúť a zavri panel
    nav.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a[href]') : null;
      if (link) close();
    });

    // Anything that changes the hash from outside the panel should close it too
    window.addEventListener('hashchange', close);
  }

  /* ---------- Spoločné ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (isOpen) {
      close();
      if (toggle) toggle.focus();
    }
  });

  // Po zväčšení okna na desktop zavri mobilný panel
  if (DESKTOP && DESKTOP.addEventListener) {
    DESKTOP.addEventListener('change', function (e) {
      if (e.matches) close();
    });
  }
})();
