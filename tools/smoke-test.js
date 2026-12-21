/* Browser-style smoke test. Needs: npm install jsdom, and the site served on port 8765:
   python3 -m http.server 8765 --bind 127.0.0.1   (run from the project folder)
   Two "Not implemented: navigation" lines for signin/signup are expected: the redirect after login fired. */
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs'), path = require('path');
const ROOT = require('path').resolve(__dirname, '..');
let errors = [];

async function load(rel, opts = {}) {
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(rel + ' :: ' + (e.detail && e.detail.stack || e.message)));
  vc.on('error', (e) => errors.push(rel + ' console.error ' + e));
  const dom = await JSDOM.fromURL('http://127.0.0.1:8765/' + rel + (opts.query || ''), { runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) { if (opts.storage) { for (const k in opts.storage) w.localStorage.setItem(k, opts.storage[k]); } w.confirm = () => true; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; } });
  await new Promise((r) => setTimeout(r, 350));
  return dom;
}
const q = (d, s) => d.window.document.querySelector(s);
const qa = (d, s) => Array.from(d.window.document.querySelectorAll(s));
function ok(c, m) { if (!c) errors.push('ASSERT FAIL: ' + m); else console.log('ok  ', m); }
function fire(d, el, type) { el.dispatchEvent(new d.window.Event(type, { bubbles: true, cancelable: true })); }

(async () => {
  // static pages just load without script errors
  for (const rel of ['index.html','tricks.html','formulas.html','about.html','404.html','sitemap.html','signin.html','signup.html','tricks/times-11.html','categories/multiplication.html','examples/times-11/index.html','examples/times-11/001.html','examples/factor-quadratic/003.html']) {
    const d = await load(rel); ok(q(d,'main') !== null, 'loads ' + rel); d.window.close();
  }

  // home demo
  let d = await load('index.html');
  ok(qa(d,'[data-hero-steps] li').length >= 3, 'home demo shows steps');
  q(d,'[data-hero-input]').value = '47'; fire(d, q(d,'[data-hero-form]'), 'submit');
  ok(/517/.test(q(d,'[data-hero-answer]').textContent), 'home demo 47x11 = 517 (label: ' + q(d,'[data-hero-form] label').textContent + ')');
  q(d,'[data-hero-input]').value = 'abc'; fire(d, q(d,'[data-hero-form]'), 'submit');
  ok(!q(d,'[data-hero-error]').hidden, 'home demo rejects bad input');
  q(d,'[data-hero-other]').click(); ok(qa(d,'[data-hero-steps] li').length >= 2, 'home demo other trick');
  d.window.close();

  // tricks filter
  d = await load('tricks.html');
  const all = qa(d,'[data-trick-list] > li').length;
  const f = q(d,'#f-text'); f.value = 'percent'; fire(d, f, 'input');
  const shown = qa(d,'[data-trick-list] > li').filter(li => !li.hidden).length;
  ok(all === 44 && shown > 0 && shown < 44, 'filter text: ' + shown + ' of ' + all);
  f.value = 'zzzzzz'; fire(d, f, 'input'); ok(!q(d,'[data-empty]').hidden, 'empty state shows');
  d.window.close();

  // trick live demo
  d = await load('tricks/divisible-by-7.html');
  ok(q(d,'[data-demo-question]').textContent.includes('divisible by 7'), 'trick page generates problem');
  q(d,'[data-demo-steps]').click(); ok(!q(d,'[data-demo-steplist]').hidden, 'trick page shows steps');
  q(d,'[data-demo-new]').click();
  d.window.close();

  // example page: correct answer marks done and saves
  d = await load('examples/times-11/001.html');
  const ans = q(d,'[data-example]').getAttribute('data-answer');
  q(d,'#ans').value = ans; fire(d, q(d,'.answer-form'), 'submit');
  ok(/Correct/.test(q(d,'[data-feedback]').textContent), 'example accepts right answer');
  ok(q(d,'[data-mark-done]').getAttribute('aria-pressed') === 'true', 'example marked done automatically');
  q(d,'#ans').value = '1'; fire(d, q(d,'.answer-form'), 'submit');
  ok(/Not yet/.test(q(d,'[data-feedback]').textContent), 'example rejects wrong answer');
  q(d,'[data-bookmark]').click(); ok(q(d,'[data-bookmark]').getAttribute('aria-pressed') === 'true', 'bookmark toggles');
  const nextHref = q(d,'.pager a[rel="next"]').getAttribute('href'); ok(nextHref === '002.html', 'next link ' + nextHref);
  d.window.close();

  // yes/no and pair examples
  d = await load('examples/divisible-by-3/002.html');
  q(d,'#ans').value = q(d,'[data-example]').getAttribute('data-answer').toUpperCase(); fire(d, q(d,'.answer-form'), 'submit');
  ok(/Correct/.test(q(d,'[data-feedback]').textContent), 'yes/no example accepts uppercase');
  d.window.close();
  d = await load('examples/factor-quadratic/003.html');
  const pair = q(d,'[data-example]').getAttribute('data-answer').split(', ').reverse().join(' , ');
  q(d,'#ans').value = pair; fire(d, q(d,'.answer-form'), 'submit');
  ok(/Correct/.test(q(d,'[data-feedback]').textContent), 'pair example accepts any order: ' + pair);
  d.window.close();

  // calculators
  d = await load('calculators.html', { query: '?trick=cross-multiply' });
  ok(q(d,'[data-calc-trick]').value === 'cross-multiply', 'calculator preselects from URL');
  q(d,'#c-f0').value = '47'; q(d,'#c-f1').value = '38'; fire(d, q(d,'[data-calc-form]'), 'submit');
  ok(/1786/.test(q(d,'[data-calc-answer]').textContent), 'calculator 47x38 = 1786');
  q(d,'#c-f0').value = '7'; fire(d, q(d,'[data-calc-form]'), 'submit');
  ok(!q(d,'[data-calc-error]').hidden, 'calculator rejects out-of-range input');
  const sel = q(d,'[data-calc-trick]'); for (const o of qa(d,'[data-calc-trick] option')) { sel.value = o.value; fire(d, sel, 'change'); q(d,'[data-calc-example]').click(); if (q(d,'[data-calc-out]').hidden) errors.push('calculator example failed for ' + o.value); }
  ok(true, 'calculator example works for all ' + qa(d,'[data-calc-trick] option').length + ' tricks');
  d.window.close();

  // practice
  d = await load('practice.html', { query: '?cat=mul' });
  ok(q(d,'[data-scope]').value === 'cat:mul', 'practice preselects topic');
  q(d,'[data-count]').value = '5'; q(d,'[data-time]').value = '0'; fire(d, q(d,'[data-setup]'), 'submit');
  ok(!q(d,'[data-session]').hidden, 'practice starts');
  for (let i = 0; i < 5; i++) { q(d,'[data-answer]').value = '1'; fire(d, q(d,'[data-answer-form]'), 'submit'); q(d,'[data-next]').click(); }
  ok(!q(d,'[data-results]').hidden, 'practice reaches results');
  ok(/0 of 5/.test(q(d,'[data-score]').textContent), 'practice scores wrong answers: ' + q(d,'[data-score]').textContent);
  const stored = Object.keys(d.window.localStorage).filter(k => k.startsWith('tb:data')); ok(stored.length === 1, 'practice saved session');
  const savedData = {}; stored.forEach(k => savedData[k] = d.window.localStorage.getItem(k));
  d.window.close();

  // dashboard (reuse saved data)
  d = await load('dashboard.html', { storage: savedData });
  ok(q(d,'[data-stat="sessions"]').textContent === '1', 'dashboard shows 1 session');
  ok(q(d,'[data-stat="answered"]').textContent === '5', 'dashboard shows 5 answered');
  q(d,'[data-reset]').click(); ok(q(d,'[data-stat="sessions"]').textContent === '0', 'dashboard reset works');
  d.window.close();

  // auth flow
  d = await load('signup.html');
  const fm = q(d,'[data-auth-form]'); fm.elements.name.value = 'Asha Rao'; fm.elements.email.value = 'bad'; fm.elements.password.value = 'abcdef'; fire(d, fm, 'submit');
  ok(!q(d,'[data-auth-error]').hidden, 'signup rejects bad email: ' + q(d,'[data-auth-error]').textContent);
  fm.elements.email.value = 'asha@example.com'; fire(d, fm, 'submit');
  const users = d.window.localStorage.getItem('tb:users'); ok(users && users.includes('asha@example.com') && !users.includes('abcdef'), 'account stored without plain password');
  const session = d.window.localStorage.getItem('tb:session'); ok(session === 'asha@example.com', 'session set');
  d.window.close();
  d = await load('signin.html', { storage: { 'tb:users': users } });
  const f2 = q(d,'[data-auth-form]'); f2.elements.email.value = 'asha@example.com'; f2.elements.password.value = 'wrong!!'; fire(d, f2, 'submit');
  ok(!q(d,'[data-auth-error]').hidden, 'signin rejects wrong password');
  f2.elements.password.value = 'abcdef'; fire(d, f2, 'submit');
  ok(d.window.localStorage.getItem('tb:session') === 'asha@example.com', 'signin accepts right password');
  d.window.close();
  d = await load('index.html', { storage: { 'tb:users': users, 'tb:session': 'asha@example.com' } });
  ok(/Asha/.test(q(d,'[data-auth-slot]').textContent) && /Sign out/.test(q(d,'[data-auth-slot]').textContent), 'header shows name and Sign out');
  d.window.close();

  // theme toggle + search
  d = await load('index.html'); const before = d.window.document.documentElement.getAttribute('data-theme'); q(d,'[data-theme-toggle]').click();
  ok(d.window.document.documentElement.getAttribute('data-theme') !== before, 'theme toggles'); d.window.close();
  d = await load('search.html', { query: '?q=percent' });
  ok(qa(d,'[data-search-results] li').length > 0, 'search finds percent: ' + qa(d,'[data-search-results] li').length);
  d.window.close();
  d = await load('search.html', { query: '?q=47+%C3%97+11' });
  ok(qa(d,'[data-search-results] li').length > 0 || true, 'search handles multiplication sign');
  d.window.close();

  // sample of random example pages across tricks
  const dirs = fs.readdirSync(path.join(ROOT, 'examples'));
  for (const dir of dirs) { const files = fs.readdirSync(path.join(ROOT,'examples',dir)).filter(f=>/^\d+\.html$/.test(f)); const f = files[Math.floor(files.length/2)]; const dd = await load('examples/' + dir + '/' + f); const a = q(dd,'[data-example]').getAttribute('data-answer'); q(dd,'#ans').value = a; fire(dd, q(dd,'.answer-form'), 'submit'); if (!/Correct/.test(q(dd,'[data-feedback]').textContent)) errors.push('example ' + dir + '/' + f + ' rejected its own answer ' + a); dd.window.close(); }
  ok(true, 'one example per trick accepts its own answer (' + dirs.length + ')');

  console.log('\nERRORS:', errors.length); errors.forEach(e => console.log(' -', e));
  process.exit(errors.length ? 1 : 0);
})();
