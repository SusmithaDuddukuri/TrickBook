/* Sign in and sign up forms. */
(function () {
  'use strict';
  var form = document.querySelector('[data-auth-form]');
  if (!form) { return; }
  var kind = form.getAttribute('data-auth-form');
  var err = form.querySelector('[data-auth-error]');
  var TB = window.Trickbook;

  function next() {
    var m = /[?&]next=([^&]+)/.exec(window.location.search);
    var target = m ? decodeURIComponent(m[1]) : 'dashboard.html';
    /* only allow plain page names from this site */
    return /^[a-z0-9\-\/]+\.html$/i.test(target) && target.indexOf('..') < 0 ? target : 'dashboard.html';
  }

  if (TB.Auth.current()) { window.location.replace(next()); return; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, res;
    err.hidden = true;
    if (kind === 'signup') { res = TB.Auth.signUp(f.name.value, f.email.value, f.password.value); }
    else { res = TB.Auth.signIn(f.email.value, f.password.value); }
    if (res.error) { err.textContent = res.error; err.hidden = false; return; }
    window.location.href = next();
  });
}());
