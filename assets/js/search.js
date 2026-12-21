/* Search over the generated index. */
(function () {
  'use strict';
  var input = document.querySelector('[data-search-input]');
  if (!input || !window.SEARCH_INDEX) { return; }
  var out = document.querySelector('[data-search-results]');
  var status = document.querySelector('[data-search-status]');
  var form = document.querySelector('[data-search-form]');
  var index = window.SEARCH_INDEX;
  var KIND = { trick: 'Trick', example: 'Example', list: 'Examples', category: 'Topic', page: 'Page' };
  var LIMIT = 40;

  function score(row, words) {
    var t = row[0].toLowerCase(), s = 0, k;
    for (k = 0; k < words.length; k++) {
      var at = t.indexOf(words[k]);
      if (at < 0) { return 0; }
      s += at === 0 ? 3 : 1;
    }
    if (row[2] === 'trick') { s += 3; } else if (row[2] === 'category' || row[2] === 'list') { s += 2; }
    return s;
  }

  function run(q) {
    out.innerHTML = '';
    q = q.trim().toLowerCase();
    if (!q) { status.textContent = 'Type a word or number to search ' + index.length + ' pages.'; return; }
    var words = q.split(/\s+/), hits = [];
    index.forEach(function (row) { var s = score(row, words); if (s) { hits.push([s, row]); } });
    hits.sort(function (a, b) { return b[0] - a[0]; });
    status.textContent = hits.length === 0 ? 'Nothing matched "' + q + '". Try a shorter word such as "percent" or "square".' :
      hits.length + ' result' + (hits.length === 1 ? '' : 's') + (hits.length > LIMIT ? ', showing the best ' + LIMIT : '') + '.';
    hits.slice(0, LIMIT).forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = h[1][1];
      a.textContent = h[1][0];
      var kind = document.createElement('span');
      kind.className = 'kind';
      kind.textContent = KIND[h[1][2]] || '';
      li.appendChild(a);
      li.appendChild(kind);
      out.appendChild(li);
    });
  }

  var m = /[?&]q=([^&]*)/.exec(window.location.search);
  if (m) { try { input.value = decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { input.value = m[1]; } }
  input.addEventListener('input', function () { run(input.value); });
  form.addEventListener('submit', function (e) { e.preventDefault(); run(input.value); });
  run(input.value);
}());
