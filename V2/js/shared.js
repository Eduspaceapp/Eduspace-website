/* =====================================================================
   Shared by the page templates (render.js, used at build time and in the
   editor) and the runtime (main.js): HTML escaping and the paper-plane
   geometry that the hero sheet morphs into.
   ===================================================================== */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* viewBox 0 0 200 200. Three pieces with 4 points each, so the sheet can morph into the plane. */
  var SHEET = ['40,10 160,10 160,70 40,70', '40,70 160,70 160,130 40,130', '40,130 160,130 160,190 40,190'];
  var PLANE = ['12,96 188,40 188,40 84,116', '84,116 188,40 118,176 118,176', '84,116 118,176 70,146 70,146'];
  var PLANE_FILL = ['#bc0808', '#9e0606', '#800404']; // brand red: light side, mid-tone, shadow
  var PLANE_ANGLE = 17.6; // the plane's nose points 17.6° above +x; autoRotate adds this back

  /* THE breakpoints, for the whole site (css/styles.css uses the same numbers; the build
     checks that it uses no others):
       phone    up to 599px
       tablet   600px to 899px   (with phones: one column, the menu button, the simpler motion)
       desktop  900px and up     (laptops, iPad landscape at 1024px, big screens)
     In CSS: @media (max-width: 599px), (min-width: 600px), (max-width: 899px), (min-width: 900px) */
  var BP = { tablet: 600, desktop: 900 };

  root.EDUSPACE_SHARED = { esc: esc, SHEET: SHEET, PLANE: PLANE, PLANE_FILL: PLANE_FILL, PLANE_ANGLE: PLANE_ANGLE, BP: BP };
})(typeof window !== 'undefined' ? window : globalThis);
