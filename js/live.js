/* Live data. The same file is used by Ziyarat Planner, Miqaat Calendar and Imam & Duat Hierarchy.

   Each site ships its data as files (the built-in copy). An admin can publish an edited copy of a
   dataset to Supabase (table site_data, see ziyarat-planner/supabase/admin.sql). This script:
     1. keeps the built-in copy of each dataset (for the admin page),
     2. swaps in the edited copy saved in this browser, so pages still work offline,
     3. asks Supabase whether anything changed and, if so, saves it and reloads once.
   With no connection, no table or no edits, the built-in files are used as they are.

   Load it after the data files and before the scripts that read them. */
window.LIVE = (function () {
  'use strict';
  var C = window.LIVE_CFG || {}, URL_ = String(C.url || '').replace(/\/$/, ''), KEY = C.key || '';
  /* dataset name -> the global the site reads it from */
  var GLOBALS = {
    'zp.details': 'ZP_DETAILS', 'zp.atraaf': 'ZP_ATRAAF', 'zp.duat': 'ZP_DUAT',
    'mc.miqaats': 'MC_MIQAATS',
    'idh.data': 'ID_DATA', 'idh.hudud': 'ID_HUDUD', 'idh.duat': 'ID_DUAT'
  };
  var builtin = {}, version = {}, mine = [];

  function read(name) {
    try { var v = JSON.parse(localStorage.getItem('live:' + name) || 'null'); return v && v.v && v.data !== undefined ? v : null; }
    catch (e) { return null; }
  }
  function write(name, v, data) {
    try { localStorage.setItem('live:' + name, JSON.stringify({ v: v, data: data })); return true; } catch (e) { return false; }
  }
  function drop(name) { try { localStorage.removeItem('live:' + name); } catch (e) {} }

  /* Register a dataset: remember the built-in copy, return the edited copy if there is one. */
  function base(name, value) {
    builtin[name] = JSON.stringify(value);
    if (mine.indexOf(name) < 0) mine.push(name);
    var hit = read(name);
    if (hit) { version[name] = hit.v; return hit.data; }
    return value;
  }
  Object.keys(GLOBALS).forEach(function (name) {
    var g = GLOBALS[name];
    if (window[g] !== undefined) window[g] = base(name, window[g]);
  });

  function get(path) {
    return fetch(URL_ + '/rest/v1/' + path, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY }, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  /* Compare the saved copies with Supabase; resolves true when something changed. */
  function sync() {
    if (!URL_ || !KEY || !mine.length || !window.fetch) return Promise.resolve(false);
    var prefix = mine[0].split('.')[0];
    return get('site_data?select=name,updated_at&name=like.' + prefix + '.*').then(function (rows) {
      var remote = {}, stale = false, changed = false;
      rows.forEach(function (r) { remote[r.name] = r.updated_at; });
      mine.forEach(function (name) {
        if (remote[name] && remote[name] !== version[name]) stale = true;
        if (!remote[name] && version[name]) { drop(name); changed = true; }   /* reset to built-in */
      });
      if (!stale) return changed;
      return get('site_data?select=name,data,updated_at&name=like.' + prefix + '.*').then(function (full) {
        full.forEach(function (r) { if (mine.indexOf(r.name) >= 0 && r.updated_at !== version[r.name] && write(r.name, r.updated_at, r.data)) changed = true; });
        return changed;
      });
    }).catch(function () { return false; });
  }

  /* On a normal page load: pick up changes and reload once, unless the visitor has already started using the page. */
  var touched = false;
  ['pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { touched = true; }, { once: true, capture: true }); });
  function start() {
    sync().then(function (changed) {
      if (!changed || /^#\/admin/.test(location.hash)) return;
      var last = 0; try { last = +sessionStorage.getItem('live:reloaded') || 0; } catch (e) {}
      if (touched || Date.now() - last < 60000) return;   /* otherwise it shows on the next visit */
      try { sessionStorage.setItem('live:reloaded', String(Date.now())); } catch (e) {}
      location.reload();
    });
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);

  return { url: URL_, key: KEY, base: base, builtin: builtin, version: version, write: write, drop: drop, sync: sync };
})();
