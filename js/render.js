/* =====================================================================
   Page templates: content (content.js) + mockups (mockups.js) -> HTML.
   Pure string functions, no DOM, so the same code runs:
   - at build time (tools/build.mjs), to pre-render the production page, and
   - in the browser editor (editor.js), to re-render while text is edited.
   The output is the page's finished, static state. main.js adds motion on
   top of it (letter splits, marquees, scroll animation) and removes it again.

   EDUSPACE_RENDER.page(content, mockups, opts) -> the inner HTML of #app
   opts.editable  data-k attributes (content paths) + the edit controls
   opts.editing   edit mode is on (raw [[ ]] markers, review edit buttons)
   opts.images    { small, large } mascot URLs (default: content.brand.mascot)
   ===================================================================== */
(function (root) {
  'use strict';

  var S = root.EDUSPACE_SHARED;
  var esc = S.esc;

  function getP(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function plain(s) { return String(s == null ? '' : s).replace(/\[\[(.+?)\]\]/g, '$1'); }

  function planeSVG(cls) {
    return '<svg class="' + cls + '" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
      S.PLANE.map(function (p, i) { return '<polygon points="' + p + '" fill="' + S.PLANE_FILL[i] + '"/>'; }).join('') + '</svg>';
  }

  function page(C, M, opts) {
    opts = opts || {};
    var editing = !!opts.editing, editable = editing || !!opts.editable;
    var b = C.brand, L = C.links;
    var img = { small: (opts.images && opts.images.small) || b.mascot, large: (opts.images && opts.images.large) || b.mascot };

    /* an editable text: data-k is the content path it writes back to */
    function K(path) { return editable ? ' data-k="' + esc(path) + '"' : ''; }
    function T(path) { return esc(getP(C, path)); }
    function accent(s) { return editing ? esc(s) : esc(s).replace(/\[\[(.+?)\]\]/g, '<span class="accent">$1</span>'); }
    /* a headline that glitches: data-text feeds the red/black copies drawn by CSS */
    function glitch(text, path, extra) {
      return '<span class="glitch"' + (extra || '') + ' data-text="' + esc(editing ? text : plain(text)) + '"' + K(path) + '>';
    }

    var nav =
      '<header class="nav" id="nav">' +
        '<a class="brand" href="#top" aria-label="' + esc(b.name + ' ' + b.suffix) + ', back to top">' +
          '<img src="' + esc(img.small) + '" alt="" width="36" height="36"><span>' + esc(b.name) + ' <b>' + esc(b.suffix) + '</b></span></a>' +
        '<nav class="nav-links" aria-label="Primary">' +
          C.nav.map(function (n, i) { return '<a href="' + esc(n.href) + '" data-scramble' + K('nav.' + i + '.label') + '>' + esc(n.label) + '</a>'; }).join('') + '</nav>' +
        '<div class="nav-actions">' +
          (editable ? '<button class="pill-btn edit-toggle" type="button" aria-pressed="' + editing + '">' + (editing ? 'Stop editing' : 'Edit text') + '</button>' : '') +
          '<a class="btn btn-red btn-sm" data-mag href="' + esc(L.getStarted) + '"><span' + K('hero.primaryCta') + '>' + T('hero.primaryCta') + '</span></a></div>' +
      '</header>';

    var h = C.hero, lines = h.titleLines;
    var hero =
      '<section id="top" aria-labelledby="hero-title"><div class="hero-stage">' +
        '<div class="ruled" aria-hidden="true"></div>' +
        '<div class="margin-line m-top" aria-hidden="true"></div><div class="margin-line m-bot" aria-hidden="true"></div>' +
        '<span class="hand note-gap" aria-hidden="true">' + esc(h.gapNote) + '</span>' +
        '<div class="hero-grid">' +
          '<div class="hero-copy">' +
            '<p class="hand hero-hello"' + K('hero.hello') + '>' + esc(h.hello) + '</p>' +
            '<h1 id="hero-title" class="hero-title">' +
              lines.map(function (l, i) {
                var last = i === lines.length - 1;
                return '<span class="line' + (last ? ' accent' : '') + '"><span class="li">' +
                  glitch(l, 'hero.titleLines.' + i, (last ? ' data-auto-glitch' : '') + ' data-letters') + esc(l) + '</span>' +
                  (last ? '<svg class="underline" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M3 14 C 60 4, 120 4, 180 10 S 270 16, 297 6"/></svg>' : '') +
                  '</span></span>';
              }).join(' ') +
            '</h1>' +
            '<p class="hero-sub"' + K('hero.sub') + '>' + esc(h.sub) + '</p>' +
            '<div class="hero-actions"><a class="btn btn-red" data-mag href="' + esc(L.getStarted) + '"><span' + K('hero.primaryCta') + '>' + esc(h.primaryCta) + '</span></a>' +
              '<a class="btn btn-ghost" data-mag href="#tools"><span' + K('hero.secondaryCta') + '>' + esc(h.secondaryCta) + '</span></a></div>' +
          '</div>' +
          '<div class="hero-art" aria-hidden="true">' +
            '<span class="hand note-sheet">' + esc(h.sheetNote) + ' <svg viewBox="0 0 40 30"><path d="M2 4 C 18 2, 30 10, 34 24 M27 19 L34 25 L37 16"/></svg></span>' +
            '<div class="paper"><svg viewBox="0 0 200 200" focusable="false">' +
              S.SHEET.map(function (p) { return '<polygon class="piece" points="' + p + '"/>'; }).join('') +
              '<defs><clipPath id="sheet-avatar"><circle cx="64" cy="34" r="12"/></clipPath></defs>' +
              '<g class="sheet-details">' +
                '<circle cx="64" cy="34" r="13.5" class="sd-avatar"/>' +
                '<image href="' + esc(img.small) + '" x="52" y="22" width="24" height="24" clip-path="url(#sheet-avatar)"/>' +
                '<rect x="84" y="27" width="56" height="7" rx="3.5" class="sd-dark"/><rect x="84" y="38" width="36" height="5" rx="2.5" class="sd-soft"/>' +
                [62, 108, 150].map(function (y) {
                  return '<rect x="52" y="' + y + '" width="30" height="5" rx="2.5" class="sd-red"/>' +
                    '<rect x="52" y="' + (y + 11) + '" width="96" height="4" rx="2" class="sd-soft"/>' +
                    '<rect x="52" y="' + (y + 19) + '" width="80" height="4" rx="2" class="sd-soft"/>' +
                    (y < 150 ? '<rect x="52" y="' + (y + 27) + '" width="88" height="4" rx="2" class="sd-soft"/>' : '');
                }).join('') +
              '</g>' +
            '</svg></div>' +
          '</div>' +
        '</div>' +
        '<svg class="hero-trail" aria-hidden="true" focusable="false"><defs><mask id="hero-mask" maskUnits="userSpaceOnUse">' +
          '<path class="trail-mask"/></mask></defs><path class="trail" mask="url(#hero-mask)"/></svg>' +
        '<div class="scroll-cue" aria-hidden="true"><span class="hand">' + esc(h.scrollNote) + '</span><i></i></div>' +
      '</div></section>';

    var names = C.tools.map(function (t) { return '<span>' + esc(t.name) + '</span>'; }).join('');
    var ribbon = '<div class="ribbon" id="ribbon" aria-hidden="true"><div class="ribbon-track">' + names + names + '</div></div>';

    var manifesto =
      '<section id="manifesto" class="manifesto" aria-label="About">' +
        '<p class="manifesto-text"' + K('manifesto.text') + '>' + accent(C.manifesto.text) + '</p>' +
        '<nav class="tool-index" aria-label="' + esc(C.manifesto.indexLabel) + '">' +
          C.tools.map(function (t, i) {
            return '<a href="#tool-' + esc(t.id) + '" data-mag><b>' + esc(t.number) + '</b><span data-scramble' + K('tools.' + i + '.short') + '>' + esc(t.short) + '</span>' +
              (t.comingSoon ? '<em>Soon</em>' : '') + '</a>';
          }).join('') + '</nav>' +
      '</section>';

    var tools =
      '<section id="tools" class="tools" aria-labelledby="tools-title" tabindex="-1">' +
        '<h2 id="tools-title" class="sr-only">' + esc(C.toolsHeading) + '</h2>' +
        C.tools.map(function (t, i) {
          var mock = M[t.id], p = 'tools.' + i + '.';
          return '<article class="chapter' + (i % 2 ? ' is-flip' : '') + '" id="tool-' + esc(t.id) + '" aria-labelledby="t-' + esc(t.id) + '">' +
            '<div class="chapter-text">' +
              '<span class="node-badge" aria-hidden="true">' + esc(t.number) + '</span>' +
              '<p class="kicker" data-reveal data-scramble' + K(p + 'stage') + '>' + esc(t.stage) + '</p>' +
              '<h3 id="t-' + esc(t.id) + '" class="chapter-title" data-reveal>' + glitch(t.name, p + 'name', ' data-float') + esc(t.name) + '</span>' +
                (t.comingSoon ? ' <span class="badge-soon">Coming soon</span>' : '') + '</h3>' +
              '<p class="chapter-summary" data-reveal' + K(p + 'summary') + '>' + esc(t.summary) + '</p>' +
              '<ul class="points" data-reveal>' + t.points.map(function (pt, j) { return '<li' + K(p + 'points.' + j) + '>' + esc(pt) + '</li>'; }).join('') + '</ul>' +
              (t.cta ? '<a class="btn btn-red" data-mag data-reveal href="' + esc(t.href || L.getStarted) + '"><span' + K(p + 'cta') + '>' + esc(t.cta) + '</span> <span aria-hidden="true">→</span></a>'
                     : '<p class="soon-note" data-reveal>We are putting the finishing touches on this one.</p>') +
            '</div>' +
            '<div class="chapter-panel" aria-hidden="true"><span class="panel-num">' + esc(t.number) + '</span>' + (mock ? mock.html : '') + '</div>' +
          '</article>';
        }).join('') +
      '</section>';

    var R = C.reviews || { items: [] }, items = R.items || [];
    function reviewCard(r, i) {
      var base = 'reviews.items.' + i + '.';
      var initial = String(r.name || '?').trim().charAt(0).toUpperCase() || '?';
      return '<figure class="rv">' +
        '<span class="rv-tool"' + K(base + 'tool') + '>' + esc(r.tool) + '</span>' +
        '<blockquote class="rv-q"' + K(base + 'quote') + '>' + esc(r.quote) + '</blockquote>' +
        '<figcaption class="rv-who"><span class="rv-av" aria-hidden="true">' + esc(initial) + '</span><span>' +
          '<span class="rv-name"' + K(base + 'name') + '>' + esc(r.name) + '</span>' +
          '<span class="rv-role"' + K(base + 'role') + '>' + esc(r.role) + '</span></span></figcaption>' +
        (editing ? '<div class="rv-tools"><button type="button" data-act="rv-left" data-i="' + i + '">Move earlier</button>' +
          '<button type="button" data-act="rv-del" data-i="' + i + '">Remove</button></div>' : '') +
      '</figure>';
    }
    var reviews =
      '<section id="reviews" class="reviews on-black" aria-labelledby="reviews-title"' + (!items.length && !editing ? ' hidden' : '') + '>' +
        '<div class="reviews-head"><h2 id="reviews-title" class="section-title">' + glitch(R.title || '', 'reviews.title', ' data-float') + accent(R.title || '') + '</span></h2>' +
          '<p class="reviews-sub"' + K('reviews.sub') + '>' + esc(R.sub || '') + '</p></div>' +
        '<div class="reviews-static">' + items.map(reviewCard).join('') + '</div>' +
        (editing ? '<button type="button" class="btn btn-white rv-add" data-act="rv-add">+ Add a review</button>' : '') +
        (R.note || editing ? '<p class="reviews-note"' + K('reviews.note') + '>' + esc(R.note || '') + '</p>' : '') +
      '</section>';

    var how =
      '<section id="how" class="how on-red" aria-labelledby="how-title">' +
        '<h2 id="how-title" class="section-title">' + glitch(C.how.title, 'how.title', ' data-float') + T('how.title') + '</span></h2>' +
        '<ol class="steps">' + C.how.steps.map(function (s, i) {
          return '<li class="step"><span class="step-num" aria-hidden="true">' + (i + 1) + '</span><h3' + K('how.steps.' + i + '.title') + '>' + esc(s.title) + '</h3>' +
            '<p' + K('how.steps.' + i + '.text') + '>' + esc(s.text) + '</p></li>';
        }).join('') + '</ol>' +
      '</section>';

    var cta =
      '<section id="cta" class="cta" aria-labelledby="cta-title"><div class="cta-card on-black">' +
        '<img class="cta-mascot" src="' + esc(img.large) + '" alt="" width="128" height="128" loading="lazy">' +
        '<h2 id="cta-title" class="cta-title">' + glitch(C.cta.title, 'cta.title', ' data-float') + T('cta.title') + '</span></h2>' +
        '<p class="cta-sub"' + K('cta.sub') + '>' + T('cta.sub') + '</p>' +
        '<div class="cta-actions"><a class="btn btn-red" data-mag href="' + esc(L.getStarted) + '"><span' + K('cta.primary') + '>' + T('cta.primary') + '</span></a>' +
          '<a class="btn btn-outline-white" data-mag href="' + esc(L.logIn) + '"><span' + K('cta.secondary') + '>' + T('cta.secondary') + '</span></a></div>' +
      '</div></section>';

    var footer =
      '<footer id="footer" class="footer">' +
        '<div class="foot-brand"><img src="' + esc(img.small) + '" alt="" width="40" height="40" loading="lazy"><div><b>' + esc(b.name) + ' ' + esc(b.suffix) + '</b>' +
          '<span class="hand"' + K('footer.note') + '>' + T('footer.note') + '</span></div></div>' +
        '<nav aria-label="Footer"><ul>' + C.footer.links.map(function (l, i) {
          return '<li><a href="' + esc(l.href) + '" data-scramble' + K('footer.links.' + i + '.label') + '>' + esc(l.label) + '</a></li>';
        }).join('') + '</ul></nav>' +
        // the year is the build's; main.js keeps it current between builds
        '<p class="copy">© <span class="copy-year">' + new Date().getFullYear() + '</span> ' + esc(b.legalName) + '</p>' +
      '</footer>';

    return '<a class="skip-link" href="#main">Skip to content</a>' +
      '<div class="progress" aria-hidden="true"></div>' +
      '<div class="cursor" aria-hidden="true"></div><div class="cursor-dot" aria-hidden="true"></div>' +
      nav +
      '<main id="main" tabindex="-1">' +
        hero + ribbon +
        '<div class="journey">' +
          '<svg class="journey-svg" aria-hidden="true" focusable="false"><defs><mask id="journey-mask" maskUnits="userSpaceOnUse">' +
            '<path class="journey-mask"/></mask></defs><path class="journey-trail" mask="url(#journey-mask)"/></svg>' +
          '<div class="journey-plane" aria-hidden="true">' + planeSVG('jp') + '</div>' +
          manifesto + tools +
        '</div>' +
        reviews + how + cta +
      '</main>' +
      footer +
      (editable ? '<div class="edit-bar" id="edit-bar" role="region" aria-label="Edit text" hidden></div>' : '');
  }

  root.EDUSPACE_RENDER = { page: page, getP: getP };
})(typeof window !== 'undefined' ? window : globalThis);
