/* Home page: live demo and progress summary. */
(function () {
  'use strict';
  var E = window.TrickEngine, TB = window.Trickbook;
  var form = document.querySelector('[data-hero-form]');
  if (!form) { return; }
  var input = document.querySelector('[data-hero-input]');
  var errEl = document.querySelector('[data-hero-error]');
  var stepsEl = document.querySelector('[data-hero-steps]');
  var ansEl = document.querySelector('[data-hero-answer]');
  var other = document.querySelector('[data-hero-other]');
  var label = form.querySelector('label');
  var rotation = ['times-11', 'square-ending-5', 'times-99', 'times-5', 'sum-natural', 'times-25'];
  var at = 0;

  function show() {
    var t = E.byId(rotation[at]);
    var raw = input.value.trim();
    var n = Number(raw);
    var inputs = t.fields.length === 1 ? [n] : [n];
    var msg = (raw === '' || isNaN(n)) ? 'Type a whole number to try the trick.' : E.validate(t, inputs);
    stepsEl.innerHTML = '';
    ansEl.textContent = '';
    if (msg) { errEl.textContent = msg; errEl.hidden = false; return; }
    errEl.hidden = true;
    var sol = t.solve(inputs);
    sol.steps.forEach(function (s) {
      var li = document.createElement('li');
      li.className = 'step';
      var p = document.createElement('p');
      p.textContent = s;
      li.appendChild(p);
      stepsEl.appendChild(li);
    });
    ansEl.textContent = 'Answer: ' + sol.ans;
    ansEl.className = 'final';
  }

  function setTrick() {
    var t = E.byId(rotation[at]);
    label.textContent = t.title + ': enter a number (' + t.ranges[0][0] + ' to ' + t.ranges[0][1] + ')';
    var p = E.makeProblem(t, 5 + at * 11);
    input.value = String(p.inputs[0]);
    show();
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); show(); });
  other.addEventListener('click', function () { at = (at + 1) % rotation.length; setTrick(); });
  setTrick();

  /* progress summary */
  var note = document.querySelector('[data-home-progress]');
  if (note && TB) {
    var d = TB.Store.all(), done = Object.keys(d.done).length, ses = d.sessions.length;
    if (done || ses) {
      note.textContent = 'You have marked ' + done + ' example' + (done === 1 ? '' : 's') + ' as understood and finished ' + ses + ' practice set' + (ses === 1 ? '' : 's') + '.';
    }
  }
}());
