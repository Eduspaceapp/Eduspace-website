/* Runs in <head>, before the page is drawn (the production build inlines it).
   The hero waits hidden (html.intro) so it does not flash before main.js
   starts the intro. main.js shows it the moment the intro begins; if the
   scripts never run, it shows after 3s anyway.
   html.js: JavaScript runs, so phones get the menu button (css .menu-btn);
   without it the nav links stay a plain row under the bar. */
(function (d) {
  d.classList.add('js', 'intro');
  setTimeout(function () { d.classList.remove('intro'); }, 3000);
})(document.documentElement);
