/* Miqaat Calendar — UI. Vanilla JS, hash routes, no build step. */
(function () {
  'use strict';
  var SH = window.SH, $ = SH.$, $$ = SH.$$, esc = SH.esc, H = window.HijriDate, ALL = window.MC_MIQAATS || [];
  var app = document.getElementById('app');
  var DAY = 86400000, WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var KINDS = [['all', 'All'], ['key', 'Key miqaats'], ['eid', 'Eid & Milad'], ['shahadat', 'Shahadat'], ['duat', 'Urus of Duat'],
               ['urus', 'Other urus'], ['night', 'Nights']];

  /* ------------------------------------------------------------ dates */
  function toH(g) { var h = H.fromGregorian(new Date(g.getFullYear(), g.getMonth(), g.getDate())); return { y: h.getYear(), m: h.getMonth() + 1, d: h.getDate() }; }
  function toG(y, m, d) { var g = new H(y, m - 1, d).toGregorian(); return new Date(g.getFullYear(), g.getMonth(), g.getDate() + (g.getHours() > 12 ? 1 : 0)); }
  function dim(y, m) { return H.daysInMonth(y, m - 1); }
  function mName(m) { return H.getMonthName(m - 1); }
  function mShort(m) { return H.getShortMonthName(m - 1); }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  function addDays(g, n) { return new Date(g.getFullYear(), g.getMonth(), g.getDate() + n); }
  function same(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function iso(g) { return g.getFullYear() + '-' + ('0' + (g.getMonth() + 1)).slice(-2) + '-' + ('0' + g.getDate()).slice(-2); }
  function fromIso(s) { var p = String(s).split('-'); var g = new Date(+p[0], +p[1] - 1, +p[2]); return isNaN(g) ? null : g; }
  function gLong(g) { return g.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  function gShort(g) { return g.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  function hLong(h) { return h.d + ' ' + mName(h.m) + ' ' + h.y + ' H'; }
  function ord(n) { var s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }

  /* ---------------------------------------------------------- miqaats */
  function kind(q) {
    var t = q.t;
    if (/^Urus/i.test(t)) return /Syedna/i.test(t) && q.p === 1 ? 'duat' : 'urus';
    if (/^(Shahadat|Wafaat|Suyum|Chelum|Yawme Ashura)/i.test(t)) return 'shahadat';
    if (/Eid|Milad|Ghadir|Gadhir|Maba'th/i.test(t)) return 'eid';
    if (q.n) return 'night';
    return 'other';
  }
  var LABEL = { duat: 'Urus', urus: 'Urus', shahadat: 'Shahadat', eid: 'Eid / Milad', night: 'Night', other: 'Miqaat' };
  var byMD = {};
  ALL.forEach(function (q, i) { q.i = i; q.k = kind(q); (byMD[q.m + '-' + q.d] = byMD[q.m + '-' + q.d] || []).push(q); });
  function on(h) { return byMD[h.m + '-' + h.d] || []; }
  function match(q, f) {
    if (f === 'all') return true;
    if (f === 'key') return q.p === 1 && q.k !== 'duat' && q.k !== 'urus';
    if (f === 'night') return !!q.n;
    return q.k === f;
  }
  function tags(q) {
    return '<span class="tag tag-' + q.k + '">' + LABEL[q.k] + '</span>' + (q.n && q.k !== 'night' ? '<span class="tag tag-night">Night</span>' : '');
  }
  function when(q, g) { return q.n ? 'After Maghrib on ' + gShort(g) : gShort(g); }
  /* Reminder menu for one miqaat on Gregorian day g: Google Calendar link or a calendar file with an alert. */
  var BELL = '<svg class="ico" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 15 6 9"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>';
  function d8(g) { return iso(g).replace(/-/g, ''); }
  function evTitle(q) { return q.t + (q.n ? ' (after Maghrib)' : ''); }
  function evText(q, g) { var h = toH(g); return q.d + ' ' + mName(q.m) + ' ' + h.y + ' H' + (q.x ? ' — ' + q.x : ''); }
  function remind(q, g) {
    if (!g) return '';
    var url = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(evTitle(q)) + '&dates=' + d8(g) + '/' + d8(addDays(g, 1)) +
      '&details=' + encodeURIComponent(evText(q, g) + '\n' + location.origin + location.pathname);
    return '<details class="rem"><summary>' + BELL + ' Remind me</summary><div class="rem-menu">' +
      '<a target="_blank" rel="noopener" href="' + esc(url) + '">Google Calendar</a>' +
      '<button type="button" data-rem="' + q.i + '" data-g="' + iso(g) + '">Phone or Outlook calendar (.ics)</button></div></details>';
  }
  function item(q, g, extra, rg) {
    return '<li class="mq mq-' + q.k + '"><div><b>' + esc(q.t) + '</b>' + (q.x ? '<span>' + esc(q.x) + '</span>' : '') + (q.r ? '<a class="ref-link" target="_blank" rel="noopener" href="' + esc(q.r) + '">Reference ↗</a>' : '') +
      (q.y ? '<span>' + q.y + ' H</span>' : '') + (g ? '<span class="mq-when">' + esc(when(q, g)) + (extra || '') + '</span>' : '') + remind(q, rg || g) +
      '</div><div class="tags">' + tags(q) + '</div></li>';
  }

  /* ------------------------------------------------------------ today */
  var upFilter = SH.get('up', 'key');
  function renderToday() {
    var g = today(), h = toH(g), list = on(h);
    var up = [], i, gi, hi;
    for (i = 1; i <= 355 && up.length < 12; i++) {
      gi = addDays(g, i); hi = toH(gi);
      on(hi).forEach(function (q) { if (match(q, upFilter) && up.length < 12) up.push({ q: q, g: gi, h: hi, n: i }); });
    }
    app.innerHTML = '<div class="hero"><span class="eyebrow">Today</span><p class="hero-h">' + h.d + ' <span>' + esc(mName(h.m)) + '</span> ' + h.y + ' H</p>' +
      '<p class="hero-g">' + esc(gLong(g)) + '</p><p class="hero-n">After Maghrib today it becomes ' + esc(hLong(toH(addDays(g, 1)))) + '.</p>' +
      '<a class="btn" href="#/month">Open the calendar</a></div>' +
      '<div class="card"><h2>Miqaats today</h2>' + (list.length ? '<ul class="mqs">' + list.map(function (q) { return item(q, g); }).join('') + '</ul>'
        : '<p class="note small">No miqaat is listed for today.</p>') +
      '<div class="view-bar"><h2 style="margin:0">Coming up</h2><div class="seg views" role="group" aria-label="Which miqaats">' +
      [['key', 'Key miqaats'], ['all', 'All']].map(function (o) {
        return '<button type="button" class="opt' + (upFilter === o[0] ? ' is-on' : '') + '" data-up="' + o[0] + '" aria-pressed="' + (upFilter === o[0]) + '">' + o[1] + '</button>';
      }).join('') + '</div></div>' +
      '<ul class="mqs">' + up.map(function (u) {
        return item(u.q, u.g, ' · ' + u.h.d + ' ' + esc(mShort(u.h.m)) + ' · ' + (u.n === 1 ? 'tomorrow' : 'in ' + u.n + ' days'));
      }).join('') + '</ul><p><a href="#/miqaats">See every miqaat of the year</a></p></div>';
  }

  /* --------------------------------------------------------- calendar */
  var sel = null;
  function cells(mode, y, m) {
    var out = [], n, i, g;
    if (mode === 'h') { n = dim(y, m); for (i = 1; i <= n; i++) { g = toG(y, m, i); out.push({ g: g, h: { y: y, m: m, d: i } }); } }
    else { n = new Date(y, m, 0).getDate(); for (i = 1; i <= n; i++) { g = new Date(y, m - 1, i); out.push({ g: g, h: toH(g) }); } }
    return out;
  }
  function dayPanel(c) {
    var list = on(c.h);
    return '<h2>' + esc(hLong(c.h)) + '</h2><p class="muted">' + esc(gLong(c.g)) + '</p>' +
      (list.length ? '<ul class="mqs">' + list.map(function (q) { return item(q, q.n ? c.g : null, '', c.g); }).join('') + '</ul>' : '<p class="note small">No miqaat is listed for this day.</p>');
  }
  function renderMonth(parts) {
    var t = today(), th = toH(t), mode = parts[1] === 'g' ? 'g' : 'h', y, m;
    if (mode === 'g') { y = +parts[2] || t.getFullYear(); m = +parts[3] || t.getMonth() + 1; }
    else { y = +parts[1] || th.y; m = +parts[2] || th.m; }
    if (!(m >= 1 && m <= 12) || !(y > 0 && y < 9999)) { y = th.y; m = th.m; mode = 'h'; }
    var cs = cells(mode, y, m), first = cs[0], last = cs[cs.length - 1];
    function link(yy, mm) { if (mm < 1) { mm = 12; yy--; } if (mm > 12) { mm = 1; yy++; } return '#/month/' + (mode === 'g' ? 'g/' : '') + yy + '/' + mm; }
    var title = mode === 'h' ? mName(m) + ' ' + y + ' H' : first.g.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    var sub = mode === 'h'
      ? first.g.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' – ' + last.g.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
      : first.h.d + ' ' + mShort(first.h.m) + ' – ' + last.h.d + ' ' + mShort(last.h.m) + ' ' + last.h.y + ' H';
    var other = mode === 'h' ? '#/month/g/' + first.g.getFullYear() + '/' + (first.g.getMonth() + 1) : '#/month/' + first.h.y + '/' + first.h.m;
    if (!sel || !cs.some(function (c) { return same(c.g, sel); })) sel = cs.some(function (c) { return same(c.g, t); }) ? t : first.g;
    var grid = '';
    for (var p = 0; p < first.g.getDay(); p++) grid += '<span class="cal-pad"></span>';
    cs.forEach(function (c) {
      var list = on(c.h), big = mode === 'h' ? c.h.d : c.g.getDate();
      var small = mode === 'h' ? c.g.getDate() + (c.g.getDate() === 1 || c.h.d === 1 ? ' ' + c.g.toLocaleDateString('en-GB', { month: 'short' }) : '')
                               : c.h.d + (c.h.d === 1 || c.g.getDate() === 1 ? ' ' + mShort(c.h.m) : '');
      var dots = list.slice(0, 4).map(function (q) { return '<i class="dot-' + q.k + '"></i>'; }).join('');
      var first1 = list.filter(function (q) { return q.p === 1 && q.k !== 'duat' && q.k !== 'urus'; })[0] || list[0];
      grid += '<button type="button" class="cal-day' + (same(c.g, t) ? ' is-today' : '') + (same(c.g, sel) ? ' is-sel' : '') + (list.length ? ' has-mq' : '') +
        '" data-day="' + iso(c.g) + '" aria-pressed="' + same(c.g, sel) + '" aria-label="' + esc(hLong(c.h) + ', ' + gLong(c.g) + (list.length ? ', ' + list.length + ' miqaat' : '')) + '">' +
        '<b>' + big + '</b><small>' + esc(small) + '</small><span class="dots">' + dots + '</span>' +
        (first1 ? '<em>' + esc(first1.t) + '</em>' : '') + '</button>';
    });
    var selCell = cs.filter(function (c) { return same(c.g, sel); })[0];
    app.innerHTML = '<div class="card"><div class="cal-head"><a class="btn" href="' + link(y, m - 1) + '" aria-label="Previous month">‹</a>' +
      '<div><h1>' + esc(title) + '</h1><p class="muted">' + esc(sub) + '</p></div>' +
      '<a class="btn" href="' + link(y, m + 1) + '" aria-label="Next month">›</a></div>' +
      '<div class="view-bar"><div class="seg views" role="group" aria-label="Calendar type">' +
      '<a class="opt' + (mode === 'h' ? ' is-on' : '') + '" href="' + (mode === 'h' ? link(y, m) : other) + '">Hijri month</a>' +
      '<a class="opt' + (mode === 'g' ? ' is-on' : '') + '" href="' + (mode === 'g' ? link(y, m) : other) + '">Gregorian month</a></div>' +
      '<a class="btn" href="#/month" data-today="1">Today</a></div>' +
      '<div class="cal" role="group" aria-label="' + esc(title) + '">' + WD.map(function (w) { return '<span class="cal-wd">' + w + '</span>'; }).join('') + grid + '</div>' +
      '<p class="legend"><span><i class="dot-eid"></i> Eid / Milad</span><span><i class="dot-shahadat"></i> Shahadat</span><span><i class="dot-duat"></i> Urus</span><span><i class="dot-night"></i> Night</span></p>' +
      '<div id="dayPanel" class="day-panel" aria-live="polite">' + dayPanel(selCell) + '</div></div>';
  }

  /* ----------------------------------------------------- year's miqaats */
  var list = { y: null, f: SH.get('f', 'all'), q: '', view: SH.get('view', 'list') };
  function rows() {
    var q = list.q.trim().toLowerCase();
    return ALL.filter(function (x) {
      return match(x, list.f) && (!q || (x.t + ' ' + (x.x || '') + ' ' + mName(x.m)).toLowerCase().indexOf(q) >= 0);
    }).map(function (x) { return { q: x, g: x.d <= dim(list.y, x.m) ? toG(list.y, x.m, x.d) : null }; });
  }
  function renderList() {
    if (!list.y) list.y = toH(today()).y;
    app.innerHTML = '<div class="card"><div class="cal-head"><button type="button" class="btn" data-year="-1" aria-label="Previous year">‹</button>' +
      '<div><h1>Miqaats of ' + list.y + ' H</h1><p class="muted">' + toG(list.y, 1, 1).getFullYear() + ' – ' + toG(list.y, 12, 29).getFullYear() + '</p></div>' +
      '<button type="button" class="btn" data-year="1" aria-label="Next year">›</button></div>' +
      '<div class="filters"><label class="search"><span class="sr">Search miqaats</span><input type="search" id="mqSearch" placeholder="Search a name or month" value="' + esc(list.q) + '"></label>' +
      '<div class="chips" role="group" aria-label="Type">' + KINDS.map(function (k) {
        return '<button type="button" class="chip' + (list.f === k[0] ? ' is-on' : '') + '" data-f="' + k[0] + '" aria-pressed="' + (list.f === k[0]) + '">' + k[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="view-bar"><p class="muted" id="mqCount"></p><div class="seg views" role="group" aria-label="View">' +
      [['list', 'List'], ['table', 'Table']].map(function (v) {
        return '<button type="button" class="opt' + (list.view === v[0] ? ' is-on' : '') + '" data-view="' + v[0] + '" aria-pressed="' + (list.view === v[0]) + '">' + v[1] + '</button>';
      }).join('') + '</div></div>' +
      '<div class="rem-all"><b>' + BELL + ' Reminders for this list</b><label>For<select id="icsYears"><option value="1">' + list.y + ' H only</option><option value="3">3 years, from ' + list.y + ' H</option><option value="5">5 years, from ' + list.y + ' H</option></select></label>' +
      '<label>Alert<select id="icsAlert"><option value="eve">The evening before</option><option value="morn">That morning</option><option value="3d">3 days before</option><option value="none">No alert</option></select></label>' +
      '<button type="button" class="btn" id="icsBtn">Add to my calendar (.ics)</button>' +
      '<p class="muted small">Saves the miqaats shown below as a calendar file. Open it on your phone or computer to add them, with alerts, to your own calendar.</p></div><div id="mqOut"></div></div>';
    paintList();
  }
  function paintList() {
    var rs = rows(), out = $('#mqOut');
    $('#mqCount').textContent = rs.length + (rs.length === 1 ? ' miqaat' : ' miqaats');
    if (!rs.length) { out.innerHTML = '<p class="note">Nothing matches. Try another word or filter.</p>'; return; }
    if (list.view === 'table') {
      out.innerHTML = '<div class="table-wrap"><table class="duat-table mq-table"><thead><tr><th>Hijri date</th><th>Miqaat</th><th>Type</th><th>' + list.y + ' H falls on</th></tr></thead><tbody>' +
        rs.map(function (r) {
          return '<tr><td class="num-cell">' + r.q.d + ' ' + esc(mShort(r.q.m)) + '</td><th scope="row">' + esc(r.q.t) + (r.q.x ? '<span>' + esc(r.q.x) + '</span>' : '') + (r.q.r ? '<a class="ref-link" target="_blank" rel="noopener" href="' + esc(r.q.r) + '">Reference ↗</a>' : '') + '</th><td>' +
            LABEL[r.q.k] + (r.q.n ? ' (night)' : '') + '</td><td>' + (r.g ? esc(when(r.q, r.g)) : '—') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
      return;
    }
    var html = '', cur = 0;
    rs.forEach(function (r) {
      if (r.q.m !== cur) { if (cur) html += '</ul>'; cur = r.q.m; html += '<h2 class="mq-month"><a href="#/month/' + list.y + '/' + cur + '">' + esc(mName(cur)) + '</a></h2><ul class="mqs dated">'; }
      html += '<li class="mq mq-' + r.q.k + '"><span class="mq-day">' + r.q.d + '</span><div><b>' + esc(r.q.t) + '</b>' + (r.q.x ? '<span>' + esc(r.q.x) + '</span>' : '') + (r.q.r ? '<a class="ref-link" target="_blank" rel="noopener" href="' + esc(r.q.r) + '">Reference ↗</a>' : '') +
        '<span class="mq-when">' + (r.g ? esc(when(r.q, r.g)) : 'This month has 29 days in ' + list.y + ' H') + '</span>' + remind(r.q, r.g) + '</div><div class="tags">' + tags(r.q) + '</div></li>';
    });
    out.innerHTML = html + '</ul>';
  }
  /* Calendar files. Hijri dates fall on a different Gregorian day each year, so every year is written out as its own events. */
  var ALERTS = { eve: '-PT6H', morn: 'PT7H', '3d': '-P2DT15H' };   /* from the start of the day: 6 pm the day before, 7 am, 9 am three days before */
  function icsClean(s) { return String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n'); }
  function icsEvent(q, g, alert) {
    var out = ['BEGIN:VEVENT', 'UID:mq-' + d8(g) + '-' + q.i + '@miqaat-calendar', 'DTSTAMP:' + d8(today()) + 'T000000Z',
      'DTSTART;VALUE=DATE:' + d8(g), 'DTEND;VALUE=DATE:' + d8(addDays(g, 1)), 'SUMMARY:' + icsClean(evTitle(q)), 'DESCRIPTION:' + icsClean(evText(q, g)), 'TRANSP:TRANSPARENT'];
    if (ALERTS[alert]) out.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsClean(evTitle(q)), 'TRIGGER:' + (q.n && alert === 'eve' ? 'PT9H' : ALERTS[alert]), 'END:VALARM');
    return out.concat('END:VEVENT');
  }
  function icsSave(name, title, events) {
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Miqaat Calendar//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + icsClean(title)].concat(events, 'END:VCALENDAR');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
    a.download = name + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function ics() {
    var years = +($('#icsYears') || {}).value || 1, alert = ($('#icsAlert') || {}).value || 'eve', y0 = list.y, ev = [], n = 0;
    for (var k = 0; k < years; k++) {
      list.y = y0 + k;
      rows().forEach(function (r) { if (r.g) { ev = ev.concat(icsEvent(r.q, r.g, alert)); n++; } });
    }
    list.y = y0;
    if (!n) return SH.toast('Nothing to save. Change the filter first.');
    icsSave('miqaats-' + y0 + 'H' + (years > 1 ? '-' + (y0 + years - 1) + 'H' : ''), 'Miqaats ' + y0 + (years > 1 ? '–' + (y0 + years - 1) : '') + ' H', ev);
    SH.toast(n + ' reminders saved as a calendar file.');
  }
  function icsOne(i, g) {
    var q = ALL[i]; if (!q || !g) return;
    icsSave(q.t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) + '-' + iso(g), q.t, icsEvent(q, g, 'eve'));
    SH.toast('Saved. Open the file to add the reminder to your calendar.');
  }

  /* ---------------------------------------------------------- converter */
  function renderConvert() {
    var t = today(), h = toH(t), opts = '';
    for (var i = 1; i <= 12; i++) opts += '<option value="' + i + '"' + (i === h.m ? ' selected' : '') + '>' + esc(mName(i)) + '</option>';
    app.innerHTML = '<div class="card"><h1>Date Converter</h1><div class="cols">' +
      '<section><h2>Gregorian to Hijri</h2><label class="fld">Gregorian date<input type="date" id="cvG" value="' + iso(t) + '"></label><div class="cv-out" id="cvGOut" aria-live="polite"></div></section>' +
      '<section><h2>Hijri to Gregorian</h2><div class="fld-row"><label class="fld">Day<input type="number" id="cvD" min="1" max="30" value="' + h.d + '" inputmode="numeric"></label>' +
      '<label class="fld grow">Month<select id="cvM">' + opts + '</select></label>' +
      '<label class="fld">Year (H)<input type="number" id="cvY" min="1" max="9998" value="' + h.y + '" inputmode="numeric"></label></div><div class="cv-out" id="cvHOut" aria-live="polite"></div></section></div></div>';
    paintConvert();
  }
  function result(h, g, bad) {
    if (bad) return '<p class="note warn">' + esc(bad) + '</p>';
    var ms = on(h);
    return '<p class="cv-big">' + esc(hLong(h)) + '</p><p class="cv-big alt">' + esc(gLong(g)) + '</p>' +
      (ms.length ? '<ul class="mqs">' + ms.map(function (q) { return item(q); }).join('') + '</ul>' : '') +
      '<p><a href="#/month/' + h.y + '/' + h.m + '" data-pick="' + iso(g) + '">Show in the calendar</a></p>';
  }
  function paintConvert() {
    var g = fromIso($('#cvG').value);
    $('#cvGOut').innerHTML = g && g.getFullYear() > 622 ? result(toH(g), g) : result(null, null, 'Choose a date after the year 622.');
    var d = +$('#cvD').value, m = +$('#cvM').value, y = +$('#cvY').value;
    var bad = !(y >= 1 && y <= 9998) ? 'Enter a Hijri year.' : !(d >= 1 && d <= dim(y, m)) ? mName(m) + ' ' + y + ' H has ' + dim(y, m) + ' days.' : '';
    $('#cvHOut').innerHTML = bad ? result(null, null, bad) : result({ y: y, m: m, d: d }, toG(y, m, d));
  }

  /* ------------------------------------------------------------- events */
  app.addEventListener('click', function (e) {
    var el = e.target.closest('[data-day],[data-up],[data-year],[data-f],[data-view],[data-today],[data-pick],[data-rem],#icsBtn'); if (!el) return;
    var d = el.dataset;
    if (d.rem) return icsOne(+d.rem, fromIso(d.g));
    if (d.day) {
      sel = fromIso(d.day);
      $$('.cal-day', app).forEach(function (b) { var s = b === el; b.classList.toggle('is-sel', s); b.setAttribute('aria-pressed', s); });
      var h = toH(sel); $('#dayPanel').innerHTML = dayPanel({ g: sel, h: h });
      return;
    }
    if (d.up) { upFilter = d.up; SH.set('up', upFilter); return renderToday(); }
    if (d.year) { list.y += +d.year; return renderList(); }
    if (d.f) { list.f = d.f; SH.set('f', list.f); $$('[data-f]', app).forEach(function (b) { var s = b.dataset.f === list.f; b.classList.toggle('is-on', s); b.setAttribute('aria-pressed', s); }); return paintList(); }
    if (d.view) { list.view = d.view; SH.set('view', list.view); $$('[data-view]', app).forEach(function (b) { var s = b.dataset.view === list.view; b.classList.toggle('is-on', s); b.setAttribute('aria-pressed', s); }); return paintList(); }
    if (d.today) { sel = today(); if (location.hash === '#/month' || !location.hash.replace(/^#\/?/, '')) { e.preventDefault(); route(); } return; }
    if (d.pick) { sel = fromIso(d.pick); return; }
    if (el.id === 'icsBtn') return ics();
  });
  app.addEventListener('input', function (e) {
    if (e.target.id === 'mqSearch') { list.q = e.target.value; return paintList(); }
    if (/^cv[GDMY]$/.test(e.target.id)) paintConvert();
  });
  app.addEventListener('change', function (e) { if (/^cv[GDMY]$/.test(e.target.id)) paintConvert(); });

  function route() {
    var parts = location.hash.replace(/^#\/?/, '').split('/');
    if (!parts[0]) parts = ['month'];   /* the calendar is the opening page */
    SH.navActive(parts[0]);
    if (parts[0] === 'month') renderMonth(parts);
    else if (parts[0] === 'miqaats') renderList();
    else if (parts[0] === 'convert') renderConvert();
    else renderToday();   /* #/today */
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
  window.MC = { toH: toH, toG: toG };
})();
