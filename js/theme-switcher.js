/**
 * Svetlá a tmavá téma. Stav je iba atribút data-theme na <html>: nastaví ho už krátky skript v <head>
 * (stránka nebliká), tento skript ho prepína tlačidlom a voľbu ukladá. Bez uloženej voľby platí téma
 * systému a sleduje jej zmenu. Lišta prehliadača (meta theme-color) má farbu pozadia stránky;
 * úvod hlavnej stránky ju prefarbí sám (js/rolovanie.js počúva udalosť themechange).
 */
(function () {
  'use strict';
  var html = document.documentElement, btn = document.getElementById('themeToggle');
  var sys = matchMedia('(prefers-color-scheme: dark)');
  function saved() { try { return localStorage.getItem('theme'); } catch (e) { return null; } }
  function apply(t) {
    html.setAttribute('data-theme', t);
    var c = getComputedStyle(document.body).backgroundColor;
    [].forEach.call(document.querySelectorAll('meta[name="theme-color"]'), function (m) { m.content = c; });
    document.dispatchEvent(new Event('themechange'));
  }
  apply(saved() || (sys.matches ? 'dark' : 'light'));
  if (sys.addEventListener) sys.addEventListener('change', function (e) { if (!saved()) apply(e.matches ? 'dark' : 'light'); });
  if (btn) btn.addEventListener('click', function () {
    var t = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', t); } catch (e) {}
    apply(t);
  });
})();
