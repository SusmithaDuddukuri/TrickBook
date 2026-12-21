/* Dashboard: reads everything from local storage. */
(function () {
  'use strict';
  var TB = window.Trickbook;
  var wrap = document.querySelector('[data-dash]');
  if (!wrap || !TB) { return; }

  var user = TB.Auth.current();
  var hello = document.querySelector('[data-dash-hello]');
  hello.textContent = user ? 'Signed in as ' + user.name + '. Your progress is saved in this browser.' : 'You are using a guest profile. Sign in to keep a separate profile for each person using this computer.';
  wrap.hidden = false;

  var CATS = { mul: 'Multiplication', sq: 'Squares and Algebra', series: 'Series and Sums', pct: 'Percentages and Money', div: 'Divisibility', nt: 'Number Theory', day: 'Everyday Arithmetic' };

  function render() {
    var d = TB.Store.all(), answered = 0, correct = 0, byCat = {};
    d.sessions.forEach(function (s) {
      answered += s.total; correct += s.correct;
      Object.keys(s.byCat || {}).forEach(function (k) {
        byCat[k] = byCat[k] || { right: 0, total: 0 };
        byCat[k].right += s.byCat[k].right;
        byCat[k].total += s.byCat[k].total;
      });
    });
    function set(name, v) { document.querySelector('[data-stat="' + name + '"]').textContent = v; }
    set('done', Object.keys(d.done).length);
    set('sessions', d.sessions.length);
    set('answered', answered);
    set('accuracy', (answered ? Math.round(100 * correct / answered) : 0) + '%');
    set('streak', TB.Store.streak(d));

    var bars = document.querySelector('[data-topic-bars]');
    bars.innerHTML = '';
    var keys = Object.keys(byCat);
    document.querySelector('[data-topic-empty]').hidden = keys.length > 0;
    keys.forEach(function (k) {
      var pct = Math.round(100 * byCat[k].right / byCat[k].total);
      var li = document.createElement('li');
      var label = document.createElement('div');
      label.textContent = (CATS[k] || k) + ': ' + pct + '% (' + byCat[k].right + ' of ' + byCat[k].total + ')';
      var track = document.createElement('div');
      track.className = 'bar-track';
      track.setAttribute('role', 'img');
      track.setAttribute('aria-label', (CATS[k] || k) + ' accuracy ' + pct + ' percent');
      var fill = document.createElement('div');
      fill.className = 'bar-fill';
      fill.style.width = pct + '%';
      track.appendChild(fill);
      li.appendChild(label);
      li.appendChild(track);
      bars.appendChild(li);
    });

    var recent = document.querySelector('[data-recent]');
    recent.innerHTML = '';
    var last = d.sessions.slice(-8).reverse();
    document.querySelector('[data-recent-empty]').hidden = last.length > 0;
    last.forEach(function (s) {
      var li = document.createElement('li');
      var when = new Date(s.at).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
      li.textContent = when + ': ' + s.correct + ' of ' + s.total + ' correct in ' + s.secs + ' seconds';
      recent.appendChild(li);
    });

    var saved = document.querySelector('[data-saved]');
    saved.innerHTML = '';
    document.querySelector('[data-saved-empty]').hidden = d.saved.length > 0;
    d.saved.slice().reverse().forEach(function (s) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = s.url;
      a.textContent = s.title;
      li.appendChild(a);
      saved.appendChild(li);
    });
  }

  document.querySelector('[data-export]').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(TB.Store.all(), null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'trickbook-progress.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  document.querySelector('[data-reset]').addEventListener('click', function () {
    if (window.confirm('Reset all progress for this profile? This cannot be undone.')) {
      TB.Store.reset();
      render();
      TB.toast('Progress reset.');
    }
  });

  render();
}());
