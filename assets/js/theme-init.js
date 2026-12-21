/* Sets the colour theme before the page paints so there is no flash. */
(function () {
  var theme = 'light';
  try {
    var saved = localStorage.getItem('tb:theme');
    if (saved === 'light' || saved === 'dark') { theme = saved; }
    else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) { theme = 'dark'; }
  } catch (e) {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) { theme = 'dark'; }
  }
  document.documentElement.setAttribute('data-theme', theme);
}());
