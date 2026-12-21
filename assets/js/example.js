/* Worked-example page: answer check, hint, jump to steps. */
(function () {
  'use strict';
  var E = window.TrickEngine, TB = window.Trickbook;
  var box = document.querySelector('[data-example]');
  if (!box) { return; }
  var trick = E.byId(box.getAttribute('data-trick'));
  var answer = box.getAttribute('data-answer');
  var key = box.getAttribute('data-key');
  var form = box.querySelector('form');
  var input = box.querySelector('input[name="ans"]');
  var fb = box.querySelector('[data-feedback]');
  var hintBtn = box.querySelector('[data-hint]');
  var hintText = box.querySelector('[data-hint-text]');
  var reveal = box.querySelector('[data-reveal]');
  var tries = 0;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!input.value.trim()) { fb.textContent = 'Type your answer first.'; fb.className = 'feedback bad'; input.focus(); return; }
    tries++;
    if (E.checkAnswer(trick, input.value, answer)) {
      fb.textContent = tries === 1 ? 'Correct on the first try. Compare your method with the steps below.' : 'Correct. Compare your method with the steps below.';
      fb.className = 'feedback ok';
      var btn = document.querySelector('[data-mark-done]');
      if (btn && btn.getAttribute('aria-pressed') !== 'true') { btn.click(); }
    } else {
      fb.textContent = tries > 2 ? 'Not yet. The worked solution is just below.' : 'Not yet. Check each step and try again.';
      fb.className = 'feedback bad';
    }
  });

  hintBtn.addEventListener('click', function () {
    hintText.hidden = !hintText.hidden;
    hintBtn.textContent = hintText.hidden ? 'Show a hint' : 'Hide the hint';
  });

  reveal.addEventListener('click', function () {
    var target = document.getElementById('steps');
    target.scrollIntoView();
    target.setAttribute('tabindex', '-1');
    target.focus();
  });

  /* keyboard shortcuts for moving between examples */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || e.altKey || e.ctrlKey || e.metaKey) { return; }
    var link = null;
    if (e.key === 'ArrowRight') { link = document.querySelector('.pager a[rel="next"]'); }
    if (e.key === 'ArrowLeft') { link = document.querySelector('.pager a[rel="prev"]'); }
    if (link) { window.location.href = link.href; }
  });
  void TB;
}());
