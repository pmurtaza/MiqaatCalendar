/* Visitor counts with Google Analytics 4. The same file is used by all three sites.
   Off until a Measurement ID ("G-XXXXXXXXXX", from Google Analytics > Admin > Data streams) is put in
   window.GA_ID in js/config.js. Each page of the app (hash route) is counted as a page view.
   Not loaded on localhost, so testing does not add visits. */
(function () {
  'use strict';
  var id = String(window.GA_ID || '').trim();
  if (!/^G-[A-Z0-9]+$/.test(id) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false, anonymize_ip: true });
  function view() {
    var page = location.pathname + (location.hash.replace(/^#/, '') || '/');
    if (/^\/?(admin|t|s)(\/|$)/.test(location.hash.replace(/^#\/?/, ''))) page = location.pathname + '/' + location.hash.replace(/^#\/?/, '').split('/')[0];   /* no trip codes */
    window.gtag('event', 'page_view', { page_location: location.origin + page, page_path: page, page_title: document.title });
  }
  var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.appendChild(s);
  window.addEventListener('hashchange', function () { setTimeout(view, 50); });
  if (document.readyState === 'complete') view(); else window.addEventListener('load', view);
})();
