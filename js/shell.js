/* Shared shell: helpers, menu, theme picker, PWA install / offline / update.
   Each site sets window.APP = { name, key, sisters } before this file loads. */
(function () {
  'use strict';
  var APP = window.APP || { name: 'App', key: 'app' };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function get(k, fallback) { try { var v = localStorage.getItem(APP.key + '.' + k); return v == null ? fallback : v; } catch (e) { return fallback; } }
  function set(k, v) { try { localStorage.setItem(APP.key + '.' + k, v); } catch (e) {} }

  /* Mark the current section in the top menu and the phone tab bar. */
  function navActive(key) {
    $$('#mainNav a, #tabs a').forEach(function (a) {
      var on = (a.getAttribute('data-key') || a.getAttribute('href').replace(/^#\/?/, '').split('/')[0]) === key;
      a.classList.toggle('is-on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    var nav = $('#mainNav'), b = $('#menuBtn');
    if (nav) nav.classList.remove('open');
    if (b) b.setAttribute('aria-expanded', 'false');
  }
  var burger = $('#menuBtn');
  if (burger) burger.addEventListener('click', function () {
    var open = $('#mainNav').classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
  });

  /* Links to the sister sites, in the footer. On a local preview they point at
     the other preview ports; once deployed, fill the urls in js/config.js. */
  (function () {
    var box = $('#sisters'); if (!box) return;
    var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    var links = (APP.sisters || []).map(function (s) {
      var url = local ? 'http://' + location.hostname + ':' + s.port + '/' : s.url;
      return url ? '<a href="' + esc(url) + '">' + esc(s.name) + '</a>' : '';
    }).filter(Boolean);
    if (links.length) box.innerHTML = 'Also: ' + links.join(' · ');
  })();

  /* Theme picker. */
  var THEMES = [['emerald', 'Emerald', '#0f3d3a'], ['brown', 'Sandalwood', '#4a3521'], ['indigo', 'Indigo', '#27306b'],
                ['crimson', 'Crimson', '#6b1f2a'], ['slate', 'Slate', '#2b3640']];
  function setTheme(id) {
    var t = THEMES.filter(function (x) { return x[0] === id; })[0] || THEMES[0];
    document.documentElement.setAttribute('data-theme', t[0]);
    var meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', t[2]);
    set('theme', t[0]);
    $$('#themeMenu button').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.theme === t[0]); });
  }
  (function () {
    var btn = $('#themeBtn'), menu = $('#themeMenu'); if (!btn || !menu) return;
    menu.innerHTML = THEMES.map(function (t) {
      return '<button type="button" role="menuitemradio" data-theme="' + t[0] + '"><i style="background:' + t[2] + '"></i>' + t[1] + '</button>';
    }).join('');
    function close() { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', String(!menu.hidden)); });
    menu.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { setTheme(b.dataset.theme); close(); } });
    document.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    setTheme(get('theme', 'emerald'));
  })();

  /* PWA: install button, iOS hint, offline notice, update prompt. */
  (function () {
    var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
    var deferred = null, btn = $('#installBtn');
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (btn) btn.hidden = false; });
    if (btn) btn.addEventListener('click', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; btn.hidden = true; });
    });
    window.addEventListener('appinstalled', function () { if (btn) btn.hidden = true; toast(APP.name + ' is installed.'); });
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var hint = $('#iosHint');
    if (hint && ios && !standalone && get('iosHint') !== '1') hint.hidden = false;
    if (hint) $('#iosHintClose').addEventListener('click', function () { hint.hidden = true; set('iosHint', '1'); });
    var off = $('#offline');
    function net() { if (off) off.hidden = navigator.onLine !== false; }
    window.addEventListener('online', function () { net(); toast('Back online.'); });
    window.addEventListener('offline', net);
    net();
    var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || local)) {
      var had = !!navigator.serviceWorker.controller;
      window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
      navigator.serviceWorker.addEventListener('controllerchange', function () { if (had) { var u = $('#updateBar'); if (u) u.hidden = false; } had = true; });
      var ub = $('#updateBtn'); if (ub) ub.addEventListener('click', function () { location.reload(); });
    }
  })();

  window.SH = { $: $, $$: $$, esc: esc, toast: toast, get: get, set: set, navActive: navActive };
})();
