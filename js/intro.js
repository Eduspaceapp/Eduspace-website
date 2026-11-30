/* Runs in <head>, before the page is drawn (the production build inlines it).
   The hero waits hidden (html.intro) so it does not flash before main.js
   starts the intro. main.js shows it the moment the intro begins; if the
   scripts never run, it shows after 3s anyway. */
(function (d) {
  d.classList.add('intro');
  setTimeout(function () { d.classList.remove('intro'); }, 3000);
})(document.documentElement);
