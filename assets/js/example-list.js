/* Example index: shows which examples are marked understood. */
(function () {
  'use strict';
  var TB = window.Trickbook;
  var section = document.querySelector('[data-example-list]');
  if (!section || !TB) { return; }
  var done = TB.Store.all().done, n = 0, total = 0;
  Array.prototype.forEach.call(section.querySelectorAll('.ex-item'), function (li) {
    total++;
    if (done[li.getAttribute('data-key')]) { n++; li.querySelector('[data-done-mark]').hidden = false; }
  });
  section.querySelector('[data-done-count]').textContent = n + ' of ' + total + ' marked as understood.';
}());
