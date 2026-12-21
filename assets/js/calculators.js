/* Step-by-step calculators for every trick. */
(function () {
  'use strict';
  var E = window.TrickEngine;
  var root = document.querySelector('[data-calc]');
  if (!root) { return; }

  var select = root.querySelector('[data-calc-trick]');
  var form = root.querySelector('[data-calc-form]');
  var tagEl = root.querySelector('[data-calc-tag]');
  var formulaEl = root.querySelector('[data-calc-formula]');
  var fieldsEl = root.querySelector('[data-calc-fields]');
  var errEl = root.querySelector('[data-calc-error]');
  var out = root.querySelector('[data-calc-out]');
  var qEl = root.querySelector('[data-calc-question]');
  var stepsEl = root.querySelector('[data-calc-steps]');
  var ansEl = root.querySelector('[data-calc-answer]');
  var link = root.querySelector('[data-calc-link]');
  var exampleBtn = root.querySelector('[data-calc-example]');
  var exampleSeed = 3;

  function current() { return E.byId(select.value); }

  function buildFields() {
    var t = current();
    tagEl.textContent = t.title + ': ' + t.tag;
    formulaEl.textContent = t.formula;
    link.href = 'tricks/' + t.id + '.html';
    link.textContent = 'Read the trick: ' + t.title;
    fieldsEl.innerHTML = '';
    t.fields.forEach(function (label, k) {
      var wrap = document.createElement('div');
      wrap.className = 'field';
      var lab = document.createElement('label');
      lab.setAttribute('for', 'c-f' + k);
      lab.textContent = label + ' (' + t.ranges[k][0] + ' to ' + t.ranges[k][1] + ')';
      var inp = document.createElement('input');
      inp.type = 'text';
      inp.id = 'c-f' + k;
      inp.setAttribute('inputmode', 'numeric');
      inp.autocomplete = 'off';
      wrap.appendChild(lab);
      wrap.appendChild(inp);
      fieldsEl.appendChild(wrap);
    });
    errEl.hidden = true;
    out.hidden = true;
  }

  function read() {
    var t = current(), vals = [], k, raw, n;
    for (k = 0; k < t.fields.length; k++) {
      raw = document.getElementById('c-f' + k).value.trim().replace(/\u2212/g, '-');
      n = raw === '' ? NaN : Number(raw);
      vals.push(n);
    }
    return vals;
  }

  function run(e) {
    if (e) { e.preventDefault(); }
    var t = current(), vals = read(), msg = E.validate(t, vals);
    if (msg) { errEl.textContent = msg; errEl.hidden = false; out.hidden = true; return; }
    errEl.hidden = true;
    var sol = t.solve(vals);
    qEl.textContent = t.q(vals);
    stepsEl.innerHTML = '';
    sol.steps.forEach(function (s, k) {
      var li = document.createElement('li');
      li.className = 'step';
      var tag = document.createElement('span');
      tag.className = 'step-tag';
      tag.textContent = 'Step ' + (k + 1);
      var p = document.createElement('p');
      p.textContent = s;
      li.appendChild(tag);
      li.appendChild(p);
      stepsEl.appendChild(li);
    });
    ansEl.textContent = 'Answer: ' + sol.ans;
    out.hidden = false;
    out.scrollIntoView({ block: 'nearest' });
  }

  function fill() {
    var t = current();
    exampleSeed += 17;
    var p = E.makeProblem(t, exampleSeed);
    p.inputs.forEach(function (v, k) { document.getElementById('c-f' + k).value = String(v); });
    run();
  }

  var m = /[?&]trick=([a-z0-9\-]+)/.exec(window.location.search);
  if (m && E.byId(m[1])) { select.value = m[1]; }
  select.addEventListener('change', buildFields);
  form.addEventListener('submit', run);
  exampleBtn.addEventListener('click', fill);
  buildFields();
}());
