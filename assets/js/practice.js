/* Practice sets: pick a scope, answer against an optional timer, save the result. */
(function () {
  'use strict';
  var E = window.TrickEngine, TB = window.Trickbook;
  var root = document.querySelector('[data-practice]');
  if (!root) { return; }

  var setup = root.querySelector('[data-setup]');
  var scope = root.querySelector('[data-scope]');
  var countSel = root.querySelector('[data-count]');
  var timeSel = root.querySelector('[data-time]');
  var session = root.querySelector('[data-session]');
  var results = root.querySelector('[data-results]');
  var progress = root.querySelector('[data-progress]');
  var timerEl = root.querySelector('[data-timer]');
  var qEl = root.querySelector('[data-question]');
  var form = root.querySelector('[data-answer-form]');
  var input = root.querySelector('[data-answer]');
  var hintEl = root.querySelector('[data-answer-hint]');
  var review = root.querySelector('[data-review]');
  var fb = root.querySelector('[data-feedback]');
  var stepsEl = root.querySelector('[data-steps]');
  var nextBtn = root.querySelector('[data-next]');
  var skipBtn = root.querySelector('[data-skip]');
  var quitBtn = root.querySelector('[data-quit]');
  var againBtn = root.querySelector('[data-again]');

  var state = null;
  var tick = null;

  /* preselect from the URL: ?trick=id or ?cat=key */
  (function preselect() {
    var t = /[?&]trick=([a-z0-9\-]+)/.exec(window.location.search);
    var c = /[?&]cat=([a-z]+)/.exec(window.location.search);
    if (t && E.byId(t[1])) { scope.value = 'trick:' + t[1]; }
    else if (c && E.categories[c[1]]) { scope.value = 'cat:' + c[1]; }
  }());

  function pool() {
    var v = scope.value, list;
    if (v.indexOf('trick:') === 0) { list = [E.byId(v.slice(6))]; }
    else if (v.indexOf('cat:') === 0) { list = E.tricks.filter(function (t) { return t.cat === v.slice(4); }); }
    else { list = E.tricks.slice(); }
    return list.filter(Boolean);
  }

  function stopTimer() { if (tick) { clearInterval(tick); tick = null; } }

  function startTimer() {
    stopTimer();
    var limit = state.limit;
    if (!limit) { timerEl.textContent = 'No limit'; timerEl.className = 'timer'; return; }
    state.left = limit;
    paintTimer();
    tick = setInterval(function () {
      state.left--;
      paintTimer();
      if (state.left <= 0) { stopTimer(); finishQuestion(null, true); }
    }, 1000);
  }

  function paintTimer() {
    timerEl.textContent = state.left + 's';
    timerEl.className = 'timer' + (state.left <= 10 ? ' low' : '');
  }

  function begin(e) {
    e.preventDefault();
    var tricks = pool();
    if (!tricks.length) { return; }
    var n = parseInt(countSel.value, 10);
    var seed = Math.floor(Math.random() * 1000000);
    var rng = E.RNG(seed), qs = [], k, t, p, guard = 0, seen = {};
    while (qs.length < n && guard < n * 20) {
      guard++;
      t = rng.pick(tricks);
      p = E.makeProblem(t, Math.floor(rng.next() * 2147483647));
      var sig = t.id + ':' + p.inputs.join(',');
      if (seen[sig]) { continue; }
      seen[sig] = true;
      qs.push({ trick: t, problem: p });
    }
    state = { qs: qs, at: 0, correct: 0, answered: 0, missed: [], limit: parseInt(timeSel.value, 10), byCat: {}, locked: false, started: Date.now() };
    setup.hidden = true;
    results.hidden = true;
    session.hidden = false;
    showQuestion();
  }

  function showQuestion() {
    var cur = state.qs[state.at];
    state.locked = false;
    progress.textContent = 'Question ' + (state.at + 1) + ' of ' + state.qs.length;
    qEl.textContent = cur.problem.question;
    hintEl.textContent = cur.trick.title + '. ' + E.answerHint(cur.trick, cur.problem);
    input.value = '';
    input.disabled = false;
    form.hidden = false;
    review.hidden = true;
    input.focus();
    startTimer();
  }

  function finishQuestion(text, timedOut) {
    if (state.locked) { return; }
    state.locked = true;
    stopTimer();
    var cur = state.qs[state.at];
    var ok = text !== null && E.checkAnswer(cur.trick, text, cur.problem.answer);
    var cat = cur.trick.cat;
    state.byCat[cat] = state.byCat[cat] || { right: 0, total: 0 };
    state.byCat[cat].total++;
    state.answered++;
    if (ok) { state.correct++; state.byCat[cat].right++; }
    else { state.missed.push({ id: cur.trick.id, title: cur.trick.title, question: cur.problem.question, answer: cur.problem.answer }); }
    fb.textContent = ok ? 'Correct.' : (timedOut ? 'Time is up. The answer is ' + cur.problem.answer + '.' : (text === null ? 'Skipped. The answer is ' + cur.problem.answer + '.' : 'Not quite. The answer is ' + cur.problem.answer + '.'));
    fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
    stepsEl.innerHTML = '';
    cur.problem.steps.forEach(function (s, k) {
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
    form.hidden = true;
    review.hidden = false;
    nextBtn.textContent = state.at + 1 >= state.qs.length ? 'See results' : 'Next question';
    nextBtn.focus();
  }

  function finish() {
    stopTimer();
    session.hidden = true;
    results.hidden = false;
    var pct = state.answered ? Math.round(100 * state.correct / state.answered) : 0;
    results.querySelector('[data-score]').textContent = state.correct + ' of ' + state.answered + ' (' + pct + '%)';
    var secs = Math.round((Date.now() - state.started) / 1000);
    results.querySelector('[data-summary]').textContent = state.answered === 0 ? 'No questions were answered, so this set was not saved.' :
      (pct === 100 ? 'A perfect set in ' + secs + ' seconds.' : pct >= 70 ? 'Solid work. Review the ones you missed below.' : 'Keep going. Open the trick pages below and try the live problem on each.');
    var list = results.querySelector('[data-missed]');
    list.innerHTML = '';
    var seen = {};
    state.missed.forEach(function (m) {
      if (seen[m.id]) { return; }
      seen[m.id] = true;
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = 'tricks/' + m.id + '.html';
      a.textContent = 'Review: ' + m.title;
      var span = document.createElement('span');
      span.className = 'muted';
      span.textContent = ' (you missed: ' + m.question + ')';
      li.appendChild(a);
      li.appendChild(span);
      list.appendChild(li);
    });
    if (state.answered > 0) {
      TB.Store.addSession({ at: Date.now(), scope: scope.value || 'all', total: state.answered, correct: state.correct, secs: secs, byCat: state.byCat });
    }
    var heading = results.querySelector('h2');
    heading.setAttribute('tabindex', '-1');
    heading.focus();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!input.value.trim()) { input.focus(); return; }
    finishQuestion(input.value, false);
  });
  skipBtn.addEventListener('click', function () { finishQuestion(null, false); });
  nextBtn.addEventListener('click', function () {
    state.at++;
    if (state.at >= state.qs.length) { finish(); } else { showQuestion(); }
  });
  quitBtn.addEventListener('click', function () { finish(); });
  againBtn.addEventListener('click', function () { results.hidden = true; setup.hidden = false; scope.focus(); });
  setup.addEventListener('submit', begin);
}());
