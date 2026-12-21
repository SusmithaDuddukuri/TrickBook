'use strict';
/* Trickbook build script.
   Usage: node tools/build.js [examplesPerTrick]
   Writes all HTML pages and the generated data files into the project root. */
const fs = require('fs');
const path = require('path');
const E = require('../assets/js/engine.js');

const ROOT = path.resolve(__dirname, '..');
const PER_TRICK = parseInt(process.argv[2] || '100', 10);
const SITE = 'Trickbook';
const VERSION = '1.0.0';

/* ---------- small helpers ---------- */
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function write(rel, text) {
  const full = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, text, 'utf8');
}
function pad3(n) { return String(n).padStart(3, '0'); }
function levelName(l) { return l === 1 ? 'Beginner' : l === 2 ? 'Intermediate' : 'Advanced'; }
const catSlug = (k) => ({ mul: 'multiplication', sq: 'squares-and-algebra', series: 'series-and-sums', pct: 'percentages-and-money', div: 'divisibility', nt: 'number-theory', day: 'everyday-arithmetic' })[k];
const catKeys = Object.keys(E.categories);

/* ---------- generate the examples for each trick ---------- */
const tricks = E.tricks.map((t, idx) => {
  const examples = [];
  const seen = new Set();
  let seed = 1000 + idx * 977;
  let guard = 0;
  while (examples.length < PER_TRICK && guard < PER_TRICK * 40) {
    guard++;
    seed += 7919;
    const p = E.makeProblem(t, seed);
    const key = p.inputs.join(',');
    if (seen.has(key)) { continue; }
    if (E.validate(t, p.inputs)) { continue; }
    const expected = t.expect(p.inputs);
    if (E.norm(t.type, expected) !== E.norm(t.type, p.answer)) {
      throw new Error('Answer mismatch for ' + t.id + ' ' + key);
    }
    seen.add(key);
    examples.push(p);
  }
  return Object.assign({}, t, { examples: examples, catName: E.categories[t.cat], slug: catSlug(t.cat) });
});

/* ---------- shared chrome ---------- */
const NAV = [
  ['home', 'index.html', 'Home'],
  ['tricks', 'tricks.html', 'Tricks'],
  ['practice', 'practice.html', 'Practice'],
  ['calculators', 'calculators.html', 'Calculators'],
  ['formulas', 'formulas.html', 'Formulas'],
  ['dashboard', 'dashboard.html', 'Dashboard']
];

function logoSvg() {
  return [
    '<svg class="logo" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">',
    '  <rect x="2" y="2" width="28" height="28" rx="6" class="logo-bg"/>',
    '  <path d="M9 9l14 14M23 9L9 23" class="logo-x"/>',
    '  <rect x="6" y="24" width="20" height="3" rx="1.5" class="logo-mark"/>',
    '</svg>'
  ].join('\n');
}

function header(root, active) {
  const items = NAV.map((n) => {
    const cur = n[0] === active ? ' aria-current="page"' : '';
    return '        <li><a href="' + root + n[1] + '"' + cur + '>' + n[2] + '</a></li>';
  }).join('\n');
  return [
    '<a class="skip" href="#main">Skip to content</a>',
    '<header class="site-header">',
    '  <div class="wrap bar">',
    '    <a class="brand" href="' + root + 'index.html" aria-label="' + SITE + ' home">',
    logoSvg().split('\n').map((l) => '      ' + l).join('\n'),
    '      <span class="brand-name">' + SITE + '</span>',
    '    </a>',
    '    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" data-menu-toggle>Menu</button>',
    '    <nav id="site-nav" class="site-nav" aria-label="Main">',
    '      <ul>',
    items,
    '      </ul>',
    '    </nav>',
    '    <form class="search" role="search" action="' + root + 'search.html" method="get">',
    '      <label class="sr" for="q-header">Search tricks and examples</label>',
    '      <input id="q-header" name="q" type="search" placeholder="Search tricks" autocomplete="off">',
    '      <button type="submit">Search</button>',
    '    </form>',
    '    <div class="tools">',
    '      <button class="icon-btn" type="button" data-theme-toggle aria-label="Switch between light and dark theme">',
    '        <span class="icon-sun" aria-hidden="true">Light</span>',
    '        <span class="icon-moon" aria-hidden="true">Dark</span>',
    '      </button>',
    '      <div class="auth-slot" data-auth-slot>',
    '        <a class="btn ghost" href="' + root + 'signin.html">Sign in</a>',
    '        <a class="btn" href="' + root + 'signup.html">Create account</a>',
    '      </div>',
    '    </div>',
    '  </div>',
    '</header>'
  ].join('\n');
}

function footer(root) {
  const cats = catKeys.map((k) => '        <li><a href="' + root + 'categories/' + catSlug(k) + '.html">' + esc(E.categories[k]) + '</a></li>').join('\n');
  return [
    '<footer class="site-footer">',
    '  <div class="wrap cols">',
    '    <section aria-labelledby="f-about">',
    '      <h2 id="f-about">' + SITE + '</h2>',
    '      <p>Short, checked mental-maths methods with worked examples, practice sets and calculators that show every step.</p>',
    '      <p class="small">Version ' + VERSION + '. Everything runs in your browser and your progress stays on this device.</p>',
    '    </section>',
    '    <section aria-labelledby="f-topics">',
    '      <h2 id="f-topics">Topics</h2>',
    '      <ul>',
    cats,
    '      </ul>',
    '    </section>',
    '    <section aria-labelledby="f-learn">',
    '      <h2 id="f-learn">Learn</h2>',
    '      <ul>',
    '        <li><a href="' + root + 'tricks.html">All tricks</a></li>',
    '        <li><a href="' + root + 'practice.html">Practice sets</a></li>',
    '        <li><a href="' + root + 'calculators.html">Step-by-step calculators</a></li>',
    '        <li><a href="' + root + 'formulas.html">Formula sheet</a></li>',
    '      </ul>',
    '    </section>',
    '    <section aria-labelledby="f-site">',
    '      <h2 id="f-site">Site</h2>',
    '      <ul>',
    '        <li><a href="' + root + 'about.html">About</a></li>',
    '        <li><a href="' + root + 'sitemap.html">Sitemap</a></li>',
    '        <li><a href="' + root + 'dashboard.html">Your dashboard</a></li>',
    '        <li><a href="' + root + 'search.html">Search</a></li>',
    '      </ul>',
    '    </section>',
    '  </div>',
    '  <div class="wrap legal">',
    '    <p>&copy; 2026 ' + SITE + '. Built as a static site: open <code>index.html</code> to start.</p>',
    '  </div>',
    '</footer>',
    '<div class="toast" role="status" aria-live="polite" data-toast hidden></div>'
  ].join('\n');
}

function page(o) {
  const root = o.root || '';
  const scripts = (o.scripts || []).map((s) => '  <script src="' + root + 'assets/js/' + s + '"></script>').join('\n');
  return [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <title>' + esc(o.title) + ' | ' + SITE + '</title>',
    '  <meta name="description" content="' + esc(o.desc || o.title) + '">',
    '  <meta name="color-scheme" content="light dark">',
    '  <link rel="icon" href="' + root + 'assets/favicon.svg" type="image/svg+xml">',
    '  <link rel="stylesheet" href="' + root + 'assets/css/base.css">',
    '  <link rel="stylesheet" href="' + root + 'assets/css/layout.css">',
    '  <link rel="stylesheet" href="' + root + 'assets/css/components.css">',
    '  <script src="' + root + 'assets/js/theme-init.js"></script>',
    '</head>',
    '<body class="' + (o.bodyClass || '') + '" data-root="' + root + '" data-page="' + (o.nav || '') + '">',
    header(root, o.nav),
    '<main id="main" class="wrap main">',
    o.body,
    '</main>',
    footer(root),
    '  <script src="' + root + 'assets/js/app.js"></script>',
    scripts,
    '</body>',
    '</html>',
    ''
  ].join('\n');
}

function crumbs(root, items) {
  const li = items.map((it, k) => {
    if (k === items.length - 1) { return '      <li aria-current="page">' + esc(it[0]) + '</li>'; }
    return '      <li><a href="' + root + it[1] + '">' + esc(it[0]) + '</a></li>';
  }).join('\n');
  return ['<nav class="crumbs" aria-label="Breadcrumb">', '  <ol>', li, '  </ol>', '</nav>'].join('\n');
}

/* ---------- registry for sitemap and search ---------- */
const registry = [];
function reg(title, url, kind) { registry.push([title, url, kind]); }

/* ---------- example pages ---------- */
function exampleHref(t, n) { return 'examples/' + t.id + '/' + pad3(n) + '.html'; }

function renderExample(t, n) {
  const root = '../../';
  const ex = t.examples[n - 1];
  const total = t.examples.length;
  const title = ex.question.replace(/\.$/, '');
  const key = t.id + ':' + n;
  const prev = n > 1 ? pad3(n - 1) + '.html' : null;
  const next = n < total ? pad3(n + 1) + '.html' : null;

  const related = [];
  [-3, -2, -1, 1, 2, 3, 5, 8, 13, 21].forEach((d) => {
    let m = n + d;
    if (m < 1) { m += total; }
    if (m > total) { m -= total; }
    if (m !== n && related.indexOf(m) < 0 && m >= 1 && m <= total) { related.push(m); }
  });
  const chips = related.slice(0, 10).map((m) => '      <li><a href="' + pad3(m) + '.html">' + esc(t.examples[m - 1].question.replace(/\.$/, '')) + '</a></li>').join('\n');

  const steps = ex.steps.map((s, k) => [
    '      <li class="step">',
    '        <span class="step-tag">Step ' + (k + 1) + '</span>',
    '        <p>' + esc(s) + '</p>',
    '      </li>'
  ].join('\n')).join('\n');

  const rule = t.rule.map((r) => '      <li>' + esc(r) + '</li>').join('\n');
  const why = t.why.map((w) => '    <p>' + esc(w) + '</p>').join('\n');
  const mistakes = t.mistakes.map((m) => '      <li>' + esc(m) + '</li>').join('\n');

  const body = [
    crumbs(root, [['Home', 'index.html'], ['Tricks', 'tricks.html'], [t.title, 'tricks/' + t.id + '.html'], ['Examples', 'examples/' + t.id + '/index.html'], ['Example ' + n]]),
    '<div class="two-col">',
    '  <article class="example" data-key="' + key + '">',
    '    <header class="ex-head">',
    '      <p class="meta">',
    '        <a class="badge" href="' + root + 'categories/' + t.slug + '.html">' + esc(t.catName) + '</a>',
    '        <span class="badge level-' + t.level + '">' + levelName(t.level) + '</span>',
    '        <span class="badge plain">Example ' + n + ' of ' + total + '</span>',
    '      </p>',
    '      <h1>' + esc(title) + '</h1>',
    '      <p class="lede">Worked with the <a href="' + root + 'tricks/' + t.id + '.html">' + esc(t.title.toLowerCase()) + '</a> method. ' + esc(t.tag) + '</p>',
    '    </header>',
    '    <section class="try" id="try" aria-labelledby="try-h" data-example data-trick="' + t.id + '" data-type="' + t.type + '" data-answer="' + esc(ex.answer) + '" data-key="' + key + '">',
    '      <h2 id="try-h">Try it first</h2>',
    '      <p class="q">' + esc(ex.question) + '</p>',
    '      <form class="answer-form" novalidate>',
    '        <label for="ans">Your answer</label>',
    '        <div class="row">',
    '          <input id="ans" name="ans" type="text" inputmode="text" autocomplete="off" placeholder="' + esc(E.answerHint(t, ex)) + '">',
    '          <button class="btn" type="submit">Check answer</button>',
    '        </div>',
    '        <div class="actions">',
    '          <button class="btn ghost" type="button" data-hint>Show a hint</button>',
    '          <button class="btn ghost" type="button" data-reveal>Jump to the steps</button>',
    '        </div>',
    '      </form>',
    '      <p class="feedback" role="status" aria-live="polite" data-feedback></p>',
    '      <p class="hint" data-hint-text hidden>Hint: ' + esc(t.rule[0]) + '</p>',
    '    </section>',
    '    <section class="steps" id="steps" aria-labelledby="steps-h">',
    '      <h2 id="steps-h">Worked solution</h2>',
    '      <ol class="step-list">',
    steps,
    '      </ol>',
    '      <p class="final"><span>Answer</span> ' + esc(ex.answer) + '</p>',
    '    </section>',
    '    <section class="rule" aria-labelledby="rule-h">',
    '      <h2 id="rule-h">The rule in short</h2>',
    '      <p class="formula">' + esc(t.formula) + '</p>',
    '      <ol>',
    rule,
    '      </ol>',
    '    </section>',
    '    <section class="why" aria-labelledby="why-h">',
    '      <h2 id="why-h">Why it works</h2>',
    why,
    '    </section>',
    '    <section class="mistakes" aria-labelledby="mist-h">',
    '      <h2 id="mist-h">Common slips</h2>',
    '      <ul>',
    mistakes,
    '      </ul>',
    '    </section>',
    '    <section class="use" aria-labelledby="use-h">',
    '      <h2 id="use-h">Where you would use it</h2>',
    '      <p>' + esc(t.use) + '</p>',
    '    </section>',
    '    <section class="more" aria-labelledby="more-h">',
    '      <h2 id="more-h">More examples of this trick</h2>',
    '      <ul class="chips">',
    chips,
    '      </ul>',
    '    </section>',
    '    <nav class="pager" aria-label="Example navigation">',
    prev ? '      <a class="prev" href="' + prev + '" rel="prev">Previous example</a>' : '      <span class="prev off">Previous example</span>',
    '      <a class="mid" href="index.html">All ' + total + ' examples</a>',
    next ? '      <a class="next" href="' + next + '" rel="next">Next example</a>' : '      <span class="next off">Next example</span>',
    '    </nav>',
    '  </article>',
    '  <aside class="side" aria-label="About this trick">',
    '    <div class="card">',
    '      <h2>' + esc(t.title) + '</h2>',
    '      <p>' + esc(t.tag) + '</p>',
    '      <p class="formula">' + esc(t.formula) + '</p>',
    '      <ul class="plain">',
    '        <li><a href="' + root + 'tricks/' + t.id + '.html">Read the full trick</a></li>',
    '        <li><a href="' + root + 'calculators.html?trick=' + t.id + '">Open in the calculator</a></li>',
    '        <li><a href="' + root + 'practice.html?trick=' + t.id + '">Practise this trick</a></li>',
    '        <li><a href="index.html">Browse all ' + total + ' examples</a></li>',
    '      </ul>',
    '    </div>',
    '    <div class="card">',
    '      <h2>Your progress</h2>',
    '      <p data-progress-note>Mark this example when you understand it.</p>',
    '      <div class="actions">',
    '        <button class="btn" type="button" data-mark-done data-key="' + key + '" aria-pressed="false">Mark as understood</button>',
    '        <button class="btn ghost" type="button" data-bookmark data-url="examples/' + t.id + '/' + pad3(n) + '.html" data-title="' + esc(title) + '" aria-pressed="false">Save for later</button>',
    '      </div>',
    '    </div>',
    '  </aside>',
    '</div>'
  ].join('\n');

  write(exampleHref(t, n), page({ root: root, title: title + ' (example ' + n + ')', desc: 'Worked example: ' + ex.question + ' Uses the ' + t.title.toLowerCase() + ' method.', nav: 'tricks', body: body, scripts: ['engine.js', 'example.js'], bodyClass: 'is-example' }));
  reg(title, exampleHref(t, n), 'example');
}

function renderExampleIndex(t) {
  const root = '../../';
  const items = t.examples.map((ex, k) => [
    '    <li class="ex-item" data-key="' + t.id + ':' + (k + 1) + '">',
    '      <a href="' + pad3(k + 1) + '.html">',
    '        <span class="ex-no">' + (k + 1) + '</span>',
    '        <span class="ex-q">' + esc(ex.question) + '</span>',
    '      </a>',
    '      <span class="done-mark" data-done-mark hidden>Understood</span>',
    '    </li>'
  ].join('\n')).join('\n');
  const body = [
    crumbs(root, [['Home', 'index.html'], ['Tricks', 'tricks.html'], [t.title, 'tricks/' + t.id + '.html'], ['Examples']]),
    '<header class="page-head">',
    '  <h1>' + esc(t.title) + ': ' + t.examples.length + ' worked examples</h1>',
    '  <p class="lede">Every example has the answer hidden until you try it, then a full step-by-step solution. ' + esc(t.tag) + '</p>',
    '  <p class="formula">' + esc(t.formula) + '</p>',
    '  <p class="actions">',
    '    <a class="btn" href="001.html">Start with example 1</a>',
    '    <a class="btn ghost" href="' + root + 'tricks/' + t.id + '.html">Read the trick</a>',
    '    <a class="btn ghost" href="' + root + 'practice.html?trick=' + t.id + '">Timed practice</a>',
    '  </p>',
    '</header>',
    '<section aria-labelledby="list-h" data-example-list>',
    '  <h2 id="list-h">All examples</h2>',
    '  <p class="muted" data-done-count></p>',
    '  <ol class="ex-list">',
    items,
    '  </ol>',
    '</section>'
  ].join('\n');
  write('examples/' + t.id + '/index.html', page({ root: root, title: t.title + ' examples', desc: t.examples.length + ' worked examples of the ' + t.title.toLowerCase() + ' trick.', nav: 'tricks', body: body, scripts: ['example-list.js'] }));
  reg(t.title + ': all examples', 'examples/' + t.id + '/index.html', 'list');
}

/* ---------- trick pages ---------- */
function renderTrick(t, idx) {
  const root = '../';
  const siblings = tricks.filter((x) => x.cat === t.cat && x.id !== t.id);
  const sib = siblings.map((s) => '      <li><a href="' + s.id + '.html">' + esc(s.title) + '</a><span>' + esc(s.tag) + '</span></li>').join('\n');
  const rule = t.rule.map((r) => '    <li>' + esc(r) + '</li>').join('\n');
  const why = t.why.map((w) => '    <p>' + esc(w) + '</p>').join('\n');
  const mistakes = t.mistakes.map((m) => '    <li>' + esc(m) + '</li>').join('\n');
  const sample = t.examples.slice(0, 5).map((ex, k) => '      <li><a href="' + root + exampleHref(t, k + 1) + '">' + esc(ex.question.replace(/\.$/, '')) + '</a></li>').join('\n');
  const prevT = tricks[(idx + tricks.length - 1) % tricks.length];
  const nextT = tricks[(idx + 1) % tricks.length];
  const body = [
    crumbs(root, [['Home', 'index.html'], ['Tricks', 'tricks.html'], [t.catName, 'categories/' + t.slug + '.html'], [t.title]]),
    '<div class="two-col">',
    '  <article class="trick" data-trick="' + t.id + '">',
    '    <header class="page-head">',
    '      <p class="meta">',
    '        <a class="badge" href="' + root + 'categories/' + t.slug + '.html">' + esc(t.catName) + '</a>',
    '        <span class="badge level-' + t.level + '">' + levelName(t.level) + '</span>',
    '      </p>',
    '      <h1>' + esc(t.title) + '</h1>',
    '      <p class="lede">' + esc(t.tag) + '</p>',
    '      <p class="formula">' + esc(t.formula) + '</p>',
    '    </header>',
    '    <section class="demo" aria-labelledby="demo-h" data-live-demo>',
    '      <h2 id="demo-h">Try the trick now</h2>',
    '      <p class="q" data-demo-question>Loading a problem for you.</p>',
    '      <form class="answer-form" data-demo-form novalidate>',
    '        <label for="demo-ans">Your answer</label>',
    '        <div class="row">',
    '          <input id="demo-ans" type="text" autocomplete="off" data-demo-input>',
    '          <button class="btn" type="submit">Check answer</button>',
    '        </div>',
    '        <div class="actions">',
    '          <button class="btn ghost" type="button" data-demo-steps>Show the steps</button>',
    '          <button class="btn ghost" type="button" data-demo-new>New problem</button>',
    '        </div>',
    '      </form>',
    '      <p class="feedback" role="status" aria-live="polite" data-demo-feedback></p>',
    '      <ol class="step-list" data-demo-steplist hidden></ol>',
    '      <noscript><p class="muted">Turn on JavaScript to get a fresh problem each time. The worked examples below work without it.</p></noscript>',
    '    </section>',
    '    <section aria-labelledby="rule-h">',
    '      <h2 id="rule-h">How the method goes</h2>',
    '      <ol class="rule-list">',
    rule,
    '      </ol>',
    '    </section>',
    '    <section aria-labelledby="why-h">',
    '      <h2 id="why-h">Why it works</h2>',
    why,
    '    </section>',
    '    <section aria-labelledby="mist-h">',
    '      <h2 id="mist-h">Common slips</h2>',
    '      <ul>',
    mistakes,
    '      </ul>',
    '    </section>',
    '    <section aria-labelledby="use-h">',
    '      <h2 id="use-h">Where you would use it</h2>',
    '      <p>' + esc(t.use) + '</p>',
    '    </section>',
    '    <section aria-labelledby="ex-h">',
    '      <h2 id="ex-h">Worked examples</h2>',
    '      <p>' + t.examples.length + ' examples with full solutions. A few to start with:</p>',
    '      <ul class="plain">',
    sample,
    '      </ul>',
    '      <p><a class="btn" href="' + root + 'examples/' + t.id + '/index.html">See all ' + t.examples.length + ' examples</a></p>',
    '    </section>',
    '    <nav class="pager" aria-label="Trick navigation">',
    '      <a class="prev" href="' + prevT.id + '.html" rel="prev">' + esc(prevT.title) + '</a>',
    '      <a class="mid" href="' + root + 'tricks.html">All tricks</a>',
    '      <a class="next" href="' + nextT.id + '.html" rel="next">' + esc(nextT.title) + '</a>',
    '    </nav>',
    '  </article>',
    '  <aside class="side" aria-label="Related">',
    '    <div class="card">',
    '      <h2>Use it</h2>',
    '      <ul class="plain">',
    '        <li><a href="' + root + 'calculators.html?trick=' + t.id + '">Step-by-step calculator</a></li>',
    '        <li><a href="' + root + 'practice.html?trick=' + t.id + '">Timed practice</a></li>',
    '        <li><a href="' + root + 'examples/' + t.id + '/index.html">All worked examples</a></li>',
    '      </ul>',
    '      <button class="btn ghost" type="button" data-bookmark data-url="tricks/' + t.id + '.html" data-title="' + esc(t.title) + '" aria-pressed="false">Save this trick</button>',
    '    </div>',
    '    <div class="card">',
    '      <h2>More in ' + esc(t.catName) + '</h2>',
    '      <ul class="stack">',
    sib || '      <li>This is the only trick in its topic so far.</li>',
    '      </ul>',
    '    </div>',
    '  </aside>',
    '</div>'
  ].join('\n');
  write('tricks/' + t.id + '.html', page({ root: root, title: t.title, desc: t.tag + ' Learn the ' + t.title.toLowerCase() + ' trick with ' + t.examples.length + ' worked examples.', nav: 'tricks', body: body, scripts: ['engine.js', 'trick.js'], bodyClass: 'is-trick' }));
  reg(t.title, 'tricks/' + t.id + '.html', 'trick');
}

/* ---------- category pages ---------- */
function renderCategory(k) {
  const root = '../';
  const list = tricks.filter((t) => t.cat === k);
  const items = list.map((t) => [
    '    <li class="trick-card">',
    '      <h3><a href="' + root + 'tricks/' + t.id + '.html">' + esc(t.title) + '</a></h3>',
    '      <p>' + esc(t.tag) + '</p>',
    '      <p class="formula small">' + esc(t.formula) + '</p>',
    '      <p class="meta"><span class="badge level-' + t.level + '">' + levelName(t.level) + '</span> <a href="' + root + 'examples/' + t.id + '/index.html">' + t.examples.length + ' examples</a></p>',
    '    </li>'
  ].join('\n')).join('\n');
  const body = [
    crumbs(root, [['Home', 'index.html'], ['Tricks', 'tricks.html'], [E.categories[k]]]),
    '<header class="page-head">',
    '  <h1>' + esc(E.categories[k]) + '</h1>',
    '  <p class="lede">' + list.length + ' tricks in this topic. Start with the beginner ones and work up.</p>',
    '</header>',
    '<ul class="card-grid">',
    items,
    '</ul>',
    '<p><a class="btn" href="' + root + 'practice.html?cat=' + k + '">Practise this topic</a></p>'
  ].join('\n');
  write('categories/' + catSlug(k) + '.html', page({ root: root, title: E.categories[k], desc: 'Mental maths tricks for ' + E.categories[k].toLowerCase() + '.', nav: 'tricks', body: body }));
  reg(E.categories[k], 'categories/' + catSlug(k) + '.html', 'category');
}

/* ---------- top-level pages ---------- */
function renderTricksIndex() {
  const root = '';
  const filters = ['<option value="">All topics</option>'].concat(catKeys.map((k) => '<option value="' + k + '">' + esc(E.categories[k]) + '</option>')).map((l) => '        ' + l).join('\n');
  const items = tricks.map((t) => [
    '    <li class="trick-card" data-cat="' + t.cat + '" data-level="' + t.level + '" data-search="' + esc((t.title + ' ' + t.tag + ' ' + t.catName).toLowerCase()) + '">',
    '      <h3><a href="tricks/' + t.id + '.html">' + esc(t.title) + '</a></h3>',
    '      <p>' + esc(t.tag) + '</p>',
    '      <p class="formula small">' + esc(t.formula) + '</p>',
    '      <p class="meta"><a class="badge" href="categories/' + t.slug + '.html">' + esc(t.catName) + '</a> <span class="badge level-' + t.level + '">' + levelName(t.level) + '</span> <a href="examples/' + t.id + '/index.html">' + t.examples.length + ' examples</a></p>',
    '    </li>'
  ].join('\n')).join('\n');
  const body = [
    '<header class="page-head">',
    '  <h1>All ' + tricks.length + ' tricks</h1>',
    '  <p class="lede">Pick a topic, filter by level, or search by name.</p>',
    '</header>',
    '<form class="filters" data-filters onsubmit="return false">',
    '  <div class="field">',
    '    <label for="f-text">Search</label>',
    '    <input id="f-text" type="search" placeholder="Try: percent, square, divisible" autocomplete="off">',
    '  </div>',
    '  <div class="field">',
    '    <label for="f-cat">Topic</label>',
    '    <select id="f-cat">',
    filters,
    '    </select>',
    '  </div>',
    '  <div class="field">',
    '    <label for="f-level">Level</label>',
    '    <select id="f-level">',
    '        <option value="">Any level</option>',
    '        <option value="1">Beginner</option>',
    '        <option value="2">Intermediate</option>',
    '        <option value="3">Advanced</option>',
    '    </select>',
    '  </div>',
    '  <button class="btn ghost" type="reset" data-clear>Clear filters</button>',
    '</form>',
    '<p class="muted" role="status" aria-live="polite" data-result-count>Showing all ' + tricks.length + ' tricks.</p>',
    '<ul class="card-grid" data-trick-list>',
    items,
    '</ul>',
    '<p class="empty" data-empty hidden>No trick matches those filters. Clear a filter or try a shorter word.</p>'
  ].join('\n');
  write('tricks.html', page({ root: root, title: 'All tricks', desc: 'Browse every mental-maths trick by topic and level.', nav: 'tricks', body: body, scripts: ['tricks-page.js'] }));
  reg('All tricks', 'tricks.html', 'page');
}

function renderHome() {
  const root = '';
  const totalEx = tricks.reduce((a, t) => a + t.examples.length, 0);
  const cats = catKeys.map((k) => {
    const n = tricks.filter((t) => t.cat === k).length;
    return [
      '    <li class="topic">',
      '      <h3><a href="categories/' + catSlug(k) + '.html">' + esc(E.categories[k]) + '</a></h3>',
      '      <p>' + n + ' tricks</p>',
      '    </li>'
    ].join('\n');
  }).join('\n');
  const featured = ['times-11', 'square-ending-5', 'near-100', 'percent-building-blocks', 'divisible-by-7', 'sum-natural'].map((id) => {
    const t = tricks.find((x) => x.id === id);
    return [
      '    <li class="trick-card">',
      '      <h3><a href="tricks/' + t.id + '.html">' + esc(t.title) + '</a></h3>',
      '      <p>' + esc(t.tag) + '</p>',
      '      <p class="formula small">' + esc(t.formula) + '</p>',
      '    </li>'
    ].join('\n');
  }).join('\n');
  const body = [
    '<section class="hero" aria-labelledby="hero-h" data-home-demo>',
    '  <div class="hero-copy">',
    '    <h1 id="hero-h">Do it in your head. Check it on paper.</h1>',
    '    <p class="lede">Type any number and watch a shortcut solve it, one step at a time. ' + tricks.length + ' methods, ' + totalEx + ' worked examples.</p>',
    '    <ul class="hero-links">',
    '      <li><a class="btn" href="tricks.html">Browse all tricks</a></li>',
    '      <li><a class="btn ghost" href="practice.html">Start a practice set</a></li>',
    '    </ul>',
    '  </div>',
    '  <div class="paper" aria-live="polite">',
    '    <form class="hero-form" data-hero-form novalidate>',
    '      <label for="hero-n">Number to multiply by 11</label>',
    '      <div class="row">',
    '        <input id="hero-n" type="text" inputmode="numeric" value="47" autocomplete="off" data-hero-input>',
    '        <button class="btn" type="submit">Show me</button>',
    '      </div>',
    '    </form>',
    '    <p class="error" data-hero-error role="alert" hidden></p>',
    '    <ol class="step-list compact" data-hero-steps></ol>',
    '    <p class="final" data-hero-answer></p>',
    '    <p class="actions"><button class="btn ghost" type="button" data-hero-other>Show a different trick</button></p>',
    '  </div>',
    '</section>',
    '<section aria-labelledby="topics-h">',
    '  <h2 id="topics-h">Pick a topic</h2>',
    '  <ul class="topic-grid">',
    cats,
    '  </ul>',
    '</section>',
    '<section aria-labelledby="feat-h">',
    '  <h2 id="feat-h">Good first tricks</h2>',
    '  <ul class="card-grid">',
    featured,
    '  </ul>',
    '</section>',
    '<section aria-labelledby="how-h" class="how">',
    '  <h2 id="how-h">How to learn with this site</h2>',
    '  <ol class="rule-list">',
    '    <li><strong>Read a trick.</strong> Each one has a rule, a reason it works and common slips.</li>',
    '    <li><strong>Try a live problem.</strong> Every trick page generates a fresh problem and shows the steps on request.</li>',
    '    <li><strong>Work through examples.</strong> Answer first, then compare with the full solution.</li>',
    '    <li><strong>Practise against the clock.</strong> Build a set by topic and see your score on the dashboard.</li>',
    '  </ol>',
    '</section>',
    '<section aria-labelledby="stats-h" class="stats">',
    '  <h2 id="stats-h">Your progress on this device</h2>',
    '  <p data-home-progress>Sign in or practise as a guest to start tracking progress.</p>',
    '  <p><a class="btn ghost" href="dashboard.html">Open dashboard</a></p>',
    '</section>'
  ].join('\n');
  write('index.html', page({ root: root, title: 'Easy tricks for maths formulae', desc: 'Short mental-maths shortcuts with worked examples, practice sets and step-by-step calculators.', nav: 'home', body: body, scripts: ['engine.js', 'home.js'], bodyClass: 'is-home' }));
  reg('Home', 'index.html', 'page');
}

function renderPractice() {
  const catOpts = ['<option value="">All topics</option>'].concat(catKeys.map((k) => '<option value="cat:' + k + '">Topic: ' + esc(E.categories[k]) + '</option>')).concat(tricks.map((t) => '<option value="trick:' + t.id + '">Trick: ' + esc(t.title) + '</option>')).map((l) => '        ' + l).join('\n');
  const body = [
    '<header class="page-head">',
    '  <h1>Practice</h1>',
    '  <p class="lede">Build a set, answer as many as you can, and see which steps to review.</p>',
    '</header>',
    '<section class="practice" data-practice>',
    '  <form class="setup" data-setup novalidate>',
    '    <div class="field">',
    '      <label for="p-scope">What to practise</label>',
    '      <select id="p-scope" data-scope>',
    catOpts,
    '      </select>',
    '    </div>',
    '    <div class="field">',
    '      <label for="p-count">Number of questions</label>',
    '      <select id="p-count" data-count>',
    '        <option value="5">5 questions</option>',
    '        <option value="10" selected>10 questions</option>',
    '        <option value="20">20 questions</option>',
    '      </select>',
    '    </div>',
    '    <div class="field">',
    '      <label for="p-time">Time limit per question</label>',
    '      <select id="p-time" data-time>',
    '        <option value="0">No limit</option>',
    '        <option value="30">30 seconds</option>',
    '        <option value="60" selected>60 seconds</option>',
    '        <option value="120">2 minutes</option>',
    '      </select>',
    '    </div>',
    '    <button class="btn" type="submit">Start practice</button>',
    '  </form>',
    '  <div class="session" data-session hidden>',
    '    <div class="session-bar">',
    '      <p data-progress>Question 1 of 10</p>',
    '      <p data-timer class="timer" aria-live="off">60</p>',
    '    </div>',
    '    <p class="q" data-question></p>',
    '    <form class="answer-form" data-answer-form novalidate>',
    '      <label for="p-ans">Your answer</label>',
    '      <div class="row">',
    '        <input id="p-ans" type="text" autocomplete="off" data-answer>',
    '        <button class="btn" type="submit">Submit</button>',
    '      </div>',
    '      <p class="muted small" data-answer-hint></p>',
    '      <div class="actions">',
    '        <button class="btn ghost" type="button" data-skip>Skip</button>',
    '        <button class="btn ghost" type="button" data-quit>End practice</button>',
    '      </div>',
    '    </form>',
    '    <div class="review" data-review hidden>',
    '      <p class="feedback" data-feedback role="status" aria-live="polite"></p>',
    '      <ol class="step-list" data-steps></ol>',
    '      <p><button class="btn" type="button" data-next>Next question</button></p>',
    '    </div>',
    '  </div>',
    '  <div class="results" data-results hidden>',
    '    <h2>Results</h2>',
    '    <p class="score" data-score></p>',
    '    <p data-summary></p>',
    '    <ul class="plain" data-missed></ul>',
    '    <p class="actions">',
    '      <button class="btn" type="button" data-again>Practise again</button>',
    '      <a class="btn ghost" href="dashboard.html">View dashboard</a>',
    '    </p>',
    '  </div>',
    '</section>'
  ].join('\n');
  write('practice.html', page({ root: '', title: 'Practice', desc: 'Timed practice sets built from every trick on the site.', nav: 'practice', body: body, scripts: ['engine.js', 'practice.js'] }));
  reg('Practice', 'practice.html', 'page');
}

function renderCalculators() {
  const groups = catKeys.map((k) => '        <optgroup label="' + esc(E.categories[k]) + '">\n' + tricks.filter((t) => t.cat === k).map((t) => '          <option value="' + t.id + '">' + esc(t.title) + '</option>').join('\n') + '\n        </optgroup>').join('\n');
  const body = [
    '<header class="page-head">',
    '  <h1>Step-by-step calculators</h1>',
    '  <p class="lede">Choose a trick, enter your own numbers and see every step of the shortcut.</p>',
    '</header>',
    '<section class="calc" data-calc>',
    '  <form class="calc-form" data-calc-form novalidate>',
    '    <div class="field">',
    '      <label for="c-trick">Trick</label>',
    '      <select id="c-trick" data-calc-trick>',
    groups,
    '      </select>',
    '    </div>',
    '    <p class="muted" data-calc-tag></p>',
    '    <p class="formula" data-calc-formula></p>',
    '    <div class="fields" data-calc-fields></div>',
    '    <p class="error" role="alert" data-calc-error hidden></p>',
    '    <div class="actions">',
    '      <button class="btn" type="submit">Show the steps</button>',
    '      <button class="btn ghost" type="button" data-calc-example>Fill an example</button>',
    '    </div>',
    '  </form>',
    '  <div class="calc-out" data-calc-out hidden>',
    '    <h2>Working</h2>',
    '    <p class="q" data-calc-question></p>',
    '    <ol class="step-list" data-calc-steps></ol>',
    '    <p class="final" data-calc-answer></p>',
    '    <p><a class="btn ghost" href="tricks.html" data-calc-link>Read this trick</a></p>',
    '  </div>',
    '</section>'
  ].join('\n');
  write('calculators.html', page({ root: '', title: 'Calculators', desc: 'Enter your own numbers and see every step of each maths shortcut.', nav: 'calculators', body: body, scripts: ['engine.js', 'calculators.js'] }));
  reg('Calculators', 'calculators.html', 'page');
}

function renderFormulas() {
  const sections = catKeys.map((k) => {
    const rows = tricks.filter((t) => t.cat === k).map((t) => [
      '      <tr>',
      '        <th scope="row"><a href="tricks/' + t.id + '.html">' + esc(t.title) + '</a></th>',
      '        <td class="formula-cell">' + esc(t.formula) + '</td>',
      '        <td>' + esc(t.tag) + '</td>',
      '        <td><a href="calculators.html?trick=' + t.id + '">Calculator</a></td>',
      '      </tr>'
    ].join('\n')).join('\n');
    return [
      '<section aria-labelledby="s-' + k + '">',
      '  <h2 id="s-' + k + '">' + esc(E.categories[k]) + '</h2>',
      '  <div class="table-wrap">',
      '    <table>',
      '      <thead>',
      '        <tr><th scope="col">Trick</th><th scope="col">Formula</th><th scope="col">In one line</th><th scope="col">Try</th></tr>',
      '      </thead>',
      '      <tbody>',
      rows,
      '      </tbody>',
      '    </table>',
      '  </div>',
      '</section>'
    ].join('\n');
  }).join('\n');
  const body = ['<header class="page-head">', '  <h1>Formula sheet</h1>', '  <p class="lede">Every formula in one place. Use your browser\u2019s print option for a paper copy.</p>', '</header>', sections].join('\n');
  write('formulas.html', page({ root: '', title: 'Formula sheet', desc: 'A printable list of every mental-maths formula on the site.', nav: 'formulas', body: body }));
  reg('Formula sheet', 'formulas.html', 'page');
}

function renderDashboard() {
  const body = [
    '<header class="page-head">',
    '  <h1>Your dashboard</h1>',
    '  <p class="lede" data-dash-hello>Your progress is saved in this browser.</p>',
    '</header>',
    '<div data-dash hidden>',
    '  <section aria-labelledby="d-stats">',
    '    <h2 id="d-stats">Summary</h2>',
    '    <dl class="stat-grid">',
    '      <div><dt>Examples understood</dt><dd data-stat="done">0</dd></div>',
    '      <div><dt>Practice sessions</dt><dd data-stat="sessions">0</dd></div>',
    '      <div><dt>Questions answered</dt><dd data-stat="answered">0</dd></div>',
    '      <div><dt>Overall accuracy</dt><dd data-stat="accuracy">0%</dd></div>',
    '      <div><dt>Day streak</dt><dd data-stat="streak">0</dd></div>',
    '    </dl>',
    '  </section>',
    '  <section aria-labelledby="d-topics">',
    '    <h2 id="d-topics">Accuracy by topic</h2>',
    '    <ul class="bars" data-topic-bars></ul>',
    '    <p class="muted" data-topic-empty hidden>Finish a practice set to see accuracy by topic.</p>',
    '  </section>',
    '  <section aria-labelledby="d-recent">',
    '    <h2 id="d-recent">Recent practice</h2>',
    '    <ol class="plain" data-recent></ol>',
    '    <p class="muted" data-recent-empty hidden>No practice sets yet. <a href="practice.html">Start one</a>.</p>',
    '  </section>',
    '  <section aria-labelledby="d-saved">',
    '    <h2 id="d-saved">Saved for later</h2>',
    '    <ul class="plain" data-saved></ul>',
    '    <p class="muted" data-saved-empty hidden>Use \u201cSave for later\u201d on any trick or example.</p>',
    '  </section>',
    '  <section aria-labelledby="d-manage">',
    '    <h2 id="d-manage">Manage data</h2>',
    '    <p class="actions">',
    '      <button class="btn ghost" type="button" data-export>Download my progress</button>',
    '      <button class="btn ghost" type="button" data-reset>Reset progress</button>',
    '    </p>',
    '  </section>',
    '</div>'
  ].join('\n');
  write('dashboard.html', page({ root: '', title: 'Dashboard', desc: 'Your practice history, streak and saved tricks.', nav: 'dashboard', body: body, scripts: ['dashboard.js'] }));
  reg('Dashboard', 'dashboard.html', 'page');
}

function renderAuth(kind) {
  const signin = kind === 'signin';
  const body = [
    '<header class="page-head narrow">',
    '  <h1>' + (signin ? 'Sign in' : 'Create your account') + '</h1>',
    '  <p class="lede">' + (signin ? 'Welcome back. Pick up where you stopped.' : 'Accounts live in this browser only. Nothing is sent anywhere.') + '</p>',
    '</header>',
    '<form class="auth-form narrow" data-auth-form="' + kind + '" novalidate>',
    signin ? '' : '  <div class="field">\n    <label for="a-name">Your name</label>\n    <input id="a-name" name="name" type="text" autocomplete="name" required>\n  </div>',
    '  <div class="field">',
    '    <label for="a-email">Email</label>',
    '    <input id="a-email" name="email" type="email" autocomplete="email" required>',
    '  </div>',
    '  <div class="field">',
    '    <label for="a-pass">Password</label>',
    '    <input id="a-pass" name="password" type="password" autocomplete="' + (signin ? 'current-password' : 'new-password') + '" minlength="6" required>',
    signin ? '' : '    <p class="muted small">At least 6 characters.</p>',
    '  </div>',
    '  <p class="error" role="alert" data-auth-error hidden></p>',
    '  <button class="btn" type="submit">' + (signin ? 'Sign in' : 'Create account') + '</button>',
    '  <p class="muted">' + (signin ? 'New here? <a href="signup.html">Create an account</a>.' : 'Already registered? <a href="signin.html">Sign in</a>.') + '</p>',
    '</form>'
  ].filter((l) => l !== '').join('\n');
  write(kind + '.html', page({ root: '', title: signin ? 'Sign in' : 'Create account', desc: 'Save your progress on this device.', nav: '', body: body, scripts: ['auth.js'] }));
  reg(signin ? 'Sign in' : 'Create account', kind + '.html', 'page');
}

function renderSearch() {
  const body = [
    '<header class="page-head">',
    '  <h1>Search</h1>',
    '  <p class="lede">Find a trick or a worked example, for example \u201c47 \u00d7 11\u201d or \u201cpercent\u201d.</p>',
    '</header>',
    '<form class="filters" data-search-form action="search.html" method="get" role="search">',
    '  <div class="field grow">',
    '    <label for="s-q">Search</label>',
    '    <input id="s-q" name="q" type="search" autocomplete="off" data-search-input>',
    '  </div>',
    '  <button class="btn" type="submit">Search</button>',
    '</form>',
    '<p class="muted" role="status" aria-live="polite" data-search-status></p>',
    '<ul class="plain results-list" data-search-results></ul>',
    '<noscript><p>Search needs JavaScript. You can still browse the <a href="sitemap.html">sitemap</a>.</p></noscript>'
  ].join('\n');
  write('search.html', page({ root: '', title: 'Search', desc: 'Search every trick and worked example.', nav: '', body: body, scripts: ['search-index.js', 'search.js'] }));
  reg('Search', 'search.html', 'page');
}

function renderAbout() {
  const body = [
    '<header class="page-head">',
    '  <h1>About ' + SITE + '</h1>',
    '  <p class="lede">A free reference for mental-maths shortcuts, built to be opened straight from a folder.</p>',
    '</header>',
    '<section>',
    '  <h2>What is inside</h2>',
    '  <ul class="plain">',
    '    <li>' + tricks.length + ' tricks across ' + catKeys.length + ' topics, each with a rule, a reason it works and common slips.</li>',
    '    <li>' + tricks.reduce((a, t) => a + t.examples.length, 0) + ' worked examples. Each one hides the answer until you try, then shows every step.</li>',
    '    <li>Timed practice sets, step-by-step calculators and a printable formula sheet.</li>',
    '  </ul>',
    '</section>',
    '<section>',
    '  <h2>How the answers are checked</h2>',
    '  <p>One engine writes the steps and the answer for every trick. When the site is built, each answer is compared with an independent calculation, and the site will not build if any pair disagrees. The same engine runs in your browser, so the live problems and calculators behave the same way as the examples.</p>',
    '</section>',
    '<section>',
    '  <h2>Your data</h2>',
    '  <p>Accounts, practice history and saved items are kept in your browser\u2019s local storage. Nothing is uploaded. Clearing site data removes them. Because passwords never leave this device, the sign-in is for keeping separate profiles on a shared computer, not for security.</p>',
    '</section>',
    '<section>',
    '  <h2>Running it</h2>',
    '  <p>Open <code>index.html</code> in any modern browser. For a local web server, run <code>python3 serve.py</code> in the folder and visit the address it prints.</p>',
    '</section>'
  ].join('\n');
  write('about.html', page({ root: '', title: 'About', desc: 'What ' + SITE + ' is and how it works.', nav: '', body: body }));
  reg('About', 'about.html', 'page');
}

function render404() {
  const body = [
    '<header class="page-head narrow">',
    '  <h1>That page is not here</h1>',
    '  <p class="lede">The link may be old or mistyped. These will get you back on track.</p>',
    '  <p class="actions">',
    '    <a class="btn" href="index.html">Go to the home page</a>',
    '    <a class="btn ghost" href="tricks.html">Browse tricks</a>',
    '    <a class="btn ghost" href="search.html">Search</a>',
    '  </p>',
    '</header>'
  ].join('\n');
  write('404.html', page({ root: '', title: 'Page not found', desc: 'Page not found.', nav: '', body: body }));
}

function renderSitemap() {
  const groups = catKeys.map((k) => {
    const list = tricks.filter((t) => t.cat === k);
    const inner = list.map((t) => {
      const ex = t.examples.map((e, n) => '          <li><a href="' + exampleHref(t, n + 1) + '">' + esc(e.question.replace(/\.$/, '')) + '</a></li>').join('\n');
      return [
        '    <li>',
        '      <a href="tricks/' + t.id + '.html">' + esc(t.title) + '</a>',
        '      <details>',
        '        <summary>' + t.examples.length + ' examples</summary>',
        '        <ul class="cols">',
        ex,
        '        </ul>',
        '      </details>',
        '    </li>'
      ].join('\n');
    }).join('\n');
    return ['<section>', '  <h2><a href="categories/' + catSlug(k) + '.html">' + esc(E.categories[k]) + '</a></h2>', '  <ul class="plain">', inner, '  </ul>', '</section>'].join('\n');
  }).join('\n');
  const body = [
    '<header class="page-head">',
    '  <h1>Sitemap</h1>',
    '  <p class="lede">Every page on the site, grouped by topic.</p>',
    '</header>',
    '<section>',
    '  <h2>Main pages</h2>',
    '  <ul class="plain">',
    '    <li><a href="index.html">Home</a></li>',
    '    <li><a href="tricks.html">All tricks</a></li>',
    '    <li><a href="practice.html">Practice</a></li>',
    '    <li><a href="calculators.html">Calculators</a></li>',
    '    <li><a href="formulas.html">Formula sheet</a></li>',
    '    <li><a href="dashboard.html">Dashboard</a></li>',
    '    <li><a href="search.html">Search</a></li>',
    '    <li><a href="signin.html">Sign in</a></li>',
    '    <li><a href="signup.html">Create account</a></li>',
    '    <li><a href="about.html">About</a></li>',
    '  </ul>',
    '</section>',
    groups
  ].join('\n');
  write('sitemap.html', page({ root: '', title: 'Sitemap', desc: 'Every page on the site.', nav: '', body: body }));
}

/* ---------- generated data files ---------- */
function writeData() {
  const cat = tricks.map((t) => ({ id: t.id, title: t.title, cat: t.cat, catName: t.catName, level: t.level, tag: t.tag, examples: t.examples.length }));
  write('assets/js/catalog.js', '/* Generated by tools/build.js. Do not edit by hand. */\nwindow.TRICK_CATALOG = ' + JSON.stringify(cat, null, 1) + ';\n');
  const idx = registry.map((r) => ' ' + JSON.stringify(r)).join(',\n');
  write('assets/js/search-index.js', '/* Generated by tools/build.js. Do not edit by hand. Each row: [title, url, kind]. */\nwindow.SEARCH_INDEX = [\n' + idx + '\n];\n');
}

/* ---------- run ---------- */
tricks.forEach((t, idx) => {
  renderTrick(t, idx);
  renderExampleIndex(t);
  t.examples.forEach((ex, k) => renderExample(t, k + 1));
});
catKeys.forEach(renderCategory);
renderTricksIndex();
renderHome();
renderPractice();
renderCalculators();
renderFormulas();
renderDashboard();
renderAuth('signin');
renderAuth('signup');
renderSearch();
renderAbout();
render404();
renderSitemap();
writeData();

const total = tricks.reduce((a, t) => a + t.examples.length, 0);
console.log('Built ' + tricks.length + ' tricks, ' + total + ' examples, ' + registry.length + ' searchable pages.');
