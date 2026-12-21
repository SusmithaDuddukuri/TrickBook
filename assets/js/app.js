/* Trickbook core: storage, accounts, theme, menu, toast, bookmarks, progress. */
(function (root) {
  'use strict';

  var PREFIX = 'tb:';
  var memory = {};

  function rawGet(k) { try { return localStorage.getItem(k); } catch (e) { return memory[k] || null; } }
  function rawSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { memory[k] = v; } }
  function rawDel(k) { try { localStorage.removeItem(k); } catch (e) { delete memory[k]; } }

  function readJSON(k, fallback) {
    var v = rawGet(k);
    if (!v) { return fallback; }
    try { return JSON.parse(v); } catch (e) { return fallback; }
  }
  function writeJSON(k, v) { rawSet(k, JSON.stringify(v)); }

  /* a small non-cryptographic hash: enough to avoid storing plain passwords in a demo */
  function hash(str) {
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57, i, ch;
    for (i = 0; i < str.length; i++) {
      ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }

  /* ---------- accounts ---------- */
  var Auth = {
    users: function () { return readJSON(PREFIX + 'users', {}); },
    current: function () {
      var email = rawGet(PREFIX + 'session');
      if (!email) { return null; }
      var u = Auth.users()[email];
      return u ? { email: email, name: u.name } : null;
    },
    signUp: function (name, email, password) {
      email = String(email || '').trim().toLowerCase();
      name = String(name || '').trim();
      if (!name) { return { error: 'Enter your name.' }; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { return { error: 'Enter a valid email address, like name@example.com.' }; }
      if (String(password || '').length < 6) { return { error: 'Use a password with at least 6 characters.' }; }
      var users = Auth.users();
      if (users[email]) { return { error: 'That email already has an account. Try signing in instead.' }; }
      users[email] = { name: name, pass: hash(email + ':' + password), created: Date.now() };
      writeJSON(PREFIX + 'users', users);
      rawSet(PREFIX + 'session', email);
      return { ok: true };
    },
    signIn: function (email, password) {
      email = String(email || '').trim().toLowerCase();
      var u = Auth.users()[email];
      if (!u || u.pass !== hash(email + ':' + password)) { return { error: 'The email or password is not right. Check both and try again.' }; }
      rawSet(PREFIX + 'session', email);
      return { ok: true };
    },
    signOut: function () { rawDel(PREFIX + 'session'); }
  };

  /* ---------- per-user data ---------- */
  function userKey() { var u = Auth.current(); return u ? u.email : 'guest'; }
  function dataKey() { return PREFIX + 'data:' + userKey(); }
  function blank() { return { done: {}, saved: [], sessions: [], days: [] }; }

  var Store = {
    all: function () {
      var d = readJSON(dataKey(), null);
      if (!d) { d = blank(); }
      d.done = d.done || {}; d.saved = d.saved || []; d.sessions = d.sessions || []; d.days = d.days || [];
      return d;
    },
    save: function (d) { writeJSON(dataKey(), d); },
    today: function () { var t = new Date(); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); },
    touchDay: function (d) { var t = Store.today(); if (d.days.indexOf(t) < 0) { d.days.push(t); } },
    isDone: function (key) { return !!Store.all().done[key]; },
    setDone: function (key, on) {
      var d = Store.all();
      if (on) { d.done[key] = Date.now(); Store.touchDay(d); } else { delete d.done[key]; }
      Store.save(d);
    },
    isSaved: function (url) { return Store.all().saved.some(function (s) { return s.url === url; }); },
    toggleSaved: function (url, title) {
      var d = Store.all(), found = false;
      d.saved = d.saved.filter(function (s) { if (s.url === url) { found = true; return false; } return true; });
      if (!found) { d.saved.push({ url: url, title: title, at: Date.now() }); }
      Store.save(d);
      return !found;
    },
    addSession: function (s) {
      var d = Store.all();
      d.sessions.push(s);
      if (d.sessions.length > 200) { d.sessions = d.sessions.slice(-200); }
      Store.touchDay(d);
      Store.save(d);
    },
    streak: function (d) {
      var n = 0, t = new Date(), k;
      for (k = 0; k < 400; k++) {
        var key = t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate();
        if (d.days.indexOf(key) >= 0) { n++; }
        else if (k > 0) { break; }
        t.setDate(t.getDate() - 1);
      }
      return n;
    },
    reset: function () { rawDel(dataKey()); }
  };

  /* ---------- UI helpers ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = document.querySelector('[data-toast]');
    if (!el) { return; }
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  function rootPath() { return document.body.getAttribute('data-root') || ''; }

  function paintAuth() {
    var slot = document.querySelector('[data-auth-slot]');
    if (!slot) { return; }
    var u = Auth.current(), r = rootPath();
    if (!u) { return; }
    slot.innerHTML = '';
    var hi = document.createElement('a');
    hi.className = 'btn ghost';
    hi.href = r + 'dashboard.html';
    hi.textContent = u.name.split(' ')[0];
    hi.title = 'Open your dashboard';
    var out = document.createElement('button');
    out.type = 'button';
    out.className = 'btn ghost';
    out.textContent = 'Sign out';
    out.addEventListener('click', function () {
      Auth.signOut();
      toast('You are signed out.');
      setTimeout(function () { window.location.href = r + 'index.html'; }, 500);
    });
    slot.appendChild(hi);
    slot.appendChild(out);
  }

  function wireTheme() {
    var btn = document.querySelector('[data-theme-toggle]');
    if (!btn) { return; }
    btn.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      rawSet(PREFIX + 'theme', next);
    });
  }

  function wireMenu() {
    var btn = document.querySelector('[data-menu-toggle]');
    var nav = document.getElementById('site-nav');
    if (!btn || !nav) { return; }
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
  }

  function wireBookmarks() {
    var btns = document.querySelectorAll('[data-bookmark]');
    Array.prototype.forEach.call(btns, function (b) {
      var url = b.getAttribute('data-url'), title = b.getAttribute('data-title');
      function paint() {
        var on = Store.isSaved(url);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = on ? 'Saved. Click to remove' : (b.hasAttribute('data-label-save') ? b.getAttribute('data-label-save') : 'Save for later');
      }
      paint();
      b.addEventListener('click', function () {
        var on = Store.toggleSaved(url, title);
        paint();
        toast(on ? 'Saved to your dashboard.' : 'Removed from saved items.');
      });
    });
  }

  function wireDone() {
    var btn = document.querySelector('[data-mark-done]');
    if (!btn) { return; }
    var key = btn.getAttribute('data-key');
    function paint() {
      var on = Store.isDone(key);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.textContent = on ? 'Understood. Click to undo' : 'Mark as understood';
      var note = document.querySelector('[data-progress-note]');
      if (note) { note.textContent = on ? 'Nice. This example counts toward your progress.' : 'Mark this example when you understand it.'; }
    }
    paint();
    btn.addEventListener('click', function () {
      Store.setDone(key, !Store.isDone(key));
      paint();
    });
  }

  function init() {
    paintAuth();
    wireTheme();
    wireMenu();
    wireBookmarks();
    wireDone();
  }

  root.Trickbook = { Auth: Auth, Store: Store, toast: toast, rootPath: rootPath, readJSON: readJSON, writeJSON: writeJSON, rawGet: rawGet, rawSet: rawSet };

  /* the theme key written by theme-init and the toggle must match */
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', init); } else { init(); }
}(window));
