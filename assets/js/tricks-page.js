/* Filtering on the tricks list. The full list is already in the HTML, so this only hides items. */
(function () {
  'use strict';
  var form = document.querySelector('[data-filters]');
  if (!form) { return; }
  var text = document.getElementById('f-text');
  var cat = document.getElementById('f-cat');
  var level = document.getElementById('f-level');
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-trick-list] > li'));
  var count = document.querySelector('[data-result-count]');
  var empty = document.querySelector('[data-empty]');

  function apply() {
    var q = text.value.trim().toLowerCase(), c = cat.value, l = level.value, shown = 0;
    items.forEach(function (li) {
      var ok = (!c || li.getAttribute('data-cat') === c) && (!l || li.getAttribute('data-level') === l) && (!q || li.getAttribute('data-search').indexOf(q) >= 0);
      li.hidden = !ok;
      if (ok) { shown++; }
    });
    count.textContent = shown === items.length ? 'Showing all ' + items.length + ' tricks.' : 'Showing ' + shown + ' of ' + items.length + ' tricks.';
    empty.hidden = shown !== 0;
  }

  var m = /[?&]cat=([a-z]+)/.exec(window.location.search);
  if (m) { cat.value = m[1]; }
  text.addEventListener('input', apply);
  cat.addEventListener('change', apply);
  level.addEventListener('change', apply);
  form.addEventListener('reset', function () { setTimeout(apply, 0); });
  apply();
}());
