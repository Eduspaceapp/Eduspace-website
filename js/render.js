/* =====================================================================
   Page templates: content (content.js) + mockups (mockups.js) -> HTML.
   Pure string functions, no DOM, so the same code runs:
   - at build time (tools/build.mjs), to pre-render the production page, and
   - in the browser editor (editor.js), to re-render while text is edited.
   The output is the page's finished, static state. main.js adds motion on
   top of it (letter splits, scroll animation) and removes it again.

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

  /* ---------- the content's own lookups, shared with the build and the editor ---------- */
  function tagline(C) { return C.brand.tagline.join(' '); }
  /* an in-page target: a section key from C.sections, or a tool id */
  function anchorId(C, to) {
    if (C.sections[to]) return C.sections[to];
    for (var i = 0; i < C.tools.length; i++) if (C.tools[i].id === to) return C.tools[i].id;
    return to;   // unknown: rendered as is, so the build's link check names it
  }
  /* an outside link: { link: 'login' } -> C.links.login, or its own href */
  function linkUrl(C, item) { return item.link ? C.links[item.link] : item.href; }
  /* the inline Calendly page, built from links.booking (no Calendly script on our page).
     embed_type=Inline (+ embed_domain, added by main.js from the page's own host) is what
     Calendly's own widget sends; without both, Calendly may show its cookie banner anyway. */
  function bookingEmbedUrl(C) {
    var u = String(C.links.booking || '');
    return u + (u.indexOf('?') < 0 ? '?' : '&') + 'embed_type=Inline&hide_gdpr_banner=1&background_color=ffffff&primary_color=' +
      String(C.brand.color || '').replace('#', '');
  }
  /* a rating as people say it: 5 -> "5", 4.8 -> "4.8" */
  function ratingText(r) { return String(Math.round(Number(r) * 10) / 10); }

  function planeSVG(cls) {
    return '<svg class="' + cls + '" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
      S.PLANE.map(function (p, i) { return '<polygon points="' + p + '" fill="' + S.PLANE_FILL[i] + '"/>'; }).join('') + '</svg>';
  }

  function page(C, M, opts) {
    opts = opts || {};
    var editing = !!opts.editing, editable = editing || !!opts.editable;
    var b = C.brand, L = C.links, ID = C.sections;
    var img = { small: (opts.images && opts.images.small) || b.mascot, large: (opts.images && opts.images.large) || b.mascot };

    /* an editable text: data-k is the content path it writes back to */
    function K(path) { return editable ? ' data-k="' + esc(path) + '"' : ''; }
    function T(path) { return esc(getP(C, path)); }
    function accent(s) { return editing ? esc(s) : esc(s).replace(/\[\[(.+?)\]\]/g, '<span class="accent">$1</span>'); }
    function to(key) { return '#' + esc(anchorId(C, key)); }
    /* a headline that glitches: data-text feeds the red/black copies drawn by CSS */
    function glitch(text, path, extra) {
      return '<span class="glitch"' + (extra || '') + ' data-text="' + esc(editing ? text : plain(text)) + '"' + K(path) + '>';
    }
    function sectionTitle(id, path, cls) {
      var t = getP(C, path);
      return '<h2 id="' + id + '" class="' + (cls || 'section-title') + '">' + glitch(t, path, ' data-float') + accent(t) + '</span></h2>';
    }

    var nav =
      '<header class="nav" id="nav">' +
        '<a class="brand" href="' + to('hero') + '" aria-label="' + esc(b.name + ' ' + b.suffix) + ', back to top">' +
          '<img src="' + esc(img.small) + '" alt="" width="36" height="36"><span>' + esc(b.name) + ' <b>' + esc(b.suffix) + '</b></span></a>' +
        '<nav class="nav-links" aria-label="Primary">' +
          C.nav.map(function (n, i) { return '<a href="' + to(n.to) + '" data-scramble' + K('nav.' + i + '.label') + '>' + esc(n.label) + '</a>'; }).join('') + '</nav>' +
        '<div class="nav-actions">' +
          (editable ? '<button class="pill-btn edit-toggle" type="button" aria-pressed="' + editing + '">' + (editing ? 'Stop editing' : 'Edit text') + '</button>' : '') +
          '<a class="btn btn-red btn-sm" data-mag href="' + esc(linkUrl(C, C.navAction)) + '"><span' + K('navAction.label') + '>' + T('navAction.label') + '</span></a></div>' +
      '</header>';

    var h = C.hero, lines = b.tagline;
    var hero =
      '<section id="' + ID.hero + '" class="hero" aria-labelledby="hero-title"><div class="hero-stage">' +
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
                  glitch(l, 'brand.tagline.' + i, (last ? ' data-auto-glitch' : '') + ' data-letters') + esc(l) + '</span>' +
                  (last ? '<svg class="underline" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path d="M3 14 C 60 4, 120 4, 180 10 S 270 16, 297 6"/></svg>' : '') +
                  '</span></span>';
              }).join(' ') +
            '</h1>' +
            '<p class="hero-sub"' + K('hero.sub') + '>' + esc(h.sub) + '</p>' +
            '<div class="hero-actions"><a class="btn btn-red" data-mag href="' + to(h.primary.to) + '"><span' + K('hero.primary.label') + '>' + T('hero.primary.label') + '</span></a>' +
              '<a class="btn btn-ghost" data-mag href="' + to(h.secondary.to) + '"><span' + K('hero.secondary.label') + '>' + T('hero.secondary.label') + '</span></a></div>' +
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
            return '<a href="' + to(t.id) + '" data-mag><b>' + esc(t.number) + '</b><span data-scramble' + K('tools.' + i + '.short') + '>' + esc(t.short) + '</span>' +
              (t.comingSoon ? '<em>Soon</em>' : '') + '</a>';
          }).join('') + '</nav>' +
      '</section>';

    var tools =
      '<section id="' + ID.tools + '" class="tools" aria-labelledby="tools-title" tabindex="-1">' +
        '<h2 id="tools-title" class="sr-only">' + esc(C.toolsHeading) + '</h2>' +
        C.tools.map(function (t, i) {
          var mock = M[t.id], p = 'tools.' + i + '.';
          return '<article class="chapter' + (i % 2 ? ' is-flip' : '') + '" id="' + esc(t.id) + '" data-mock="' + esc(t.id) + '" aria-labelledby="t-' + esc(t.id) + '">' +
            '<div class="chapter-text">' +
              '<span class="node-badge" aria-hidden="true">' + esc(t.number) + '</span>' +
              '<p class="kicker" data-reveal data-scramble' + K(p + 'stage') + '>' + esc(t.stage) + '</p>' +
              '<h3 id="t-' + esc(t.id) + '" class="chapter-title" data-reveal>' + glitch(t.name, p + 'name', ' data-float') + esc(t.name) + '</span>' +
                (t.comingSoon ? ' <span class="badge-soon">Coming soon</span>' : '') + '</h3>' +
              '<p class="chapter-summary" data-reveal' + K(p + 'summary') + '>' + esc(t.summary) + '</p>' +
              '<ul class="points" data-reveal>' + t.points.map(function (pt, j) { return '<li' + K(p + 'points.' + j) + '>' + esc(pt) + '</li>'; }).join('') + '</ul>' +
              (t.cta ? '<a class="btn btn-red" data-mag data-reveal href="' + esc(t.href || L.signup) + '"><span' + K(p + 'cta') + '>' + esc(t.cta) + '</span> <span aria-hidden="true">→</span></a>'
                     : '<p class="soon-note" data-reveal>We are putting the finishing touches on this one.</p>') +
            '</div>' +
            '<div class="chapter-panel" aria-hidden="true"><span class="panel-num">' + esc(t.number) + '</span>' + (mock ? mock.html : '') + '</div>' +
          '</article>';
        }).join('') +
      '</section>';

    /* ---------- 1:1 Expert Guidance ---------- */
    var G = C.mentoring, B = G.booking;
    var mentoring =
      '<section id="' + ID.mentoring + '" class="mentoring on-black" aria-labelledby="mentoring-title">' +
        '<div class="m-wrap">' +
          '<div class="m-copy">' +
            '<p class="kicker m-kicker" data-scramble' + K('mentoring.kicker') + '>' + T('mentoring.kicker') + '</p>' +
            sectionTitle('mentoring-title', 'mentoring.title') +
            '<p class="m-intro"' + K('mentoring.intro') + '>' + T('mentoring.intro') + '</p>' +
            '<ol class="m-steps">' + G.steps.map(function (s, i) {
              // the red line joining this step to the next (drawn by scroll in main.js)
              return '<li class="m-step">' + (i < G.steps.length - 1 ? '<span class="m-seg" aria-hidden="true"></span>' : '') +
                '<span class="m-num" aria-hidden="true">' + (i + 1) + '</span><div>' +
                '<h3' + K('mentoring.steps.' + i + '.title') + '>' + esc(s.title) + '</h3>' +
                '<p' + K('mentoring.steps.' + i + '.text') + '>' + esc(s.text) + '</p></div></li>';
            }).join('') + '</ol>' +
            '<h3 class="m-help-title"' + K('mentoring.helpTitle') + '>' + T('mentoring.helpTitle') + '</h3>' +
            '<ul class="m-services">' + G.services.map(function (s, i) {
              return '<li class="m-service"><b' + K('mentoring.services.' + i + '.name') + '>' + esc(s.name) + '</b>' +
                '<span' + K('mentoring.services.' + i + '.text') + '>' + esc(s.text) + '</span></li>';
            }).join('') + '</ul>' +
            '<p class="m-free"' + K('mentoring.free') + '>' + T('mentoring.free') + '</p>' +
          '</div>' +
          '<div class="book-card" id="book">' +
            '<img class="book-mascot" src="' + esc(img.small) + '" alt="" width="56" height="56" loading="lazy">' +
            '<h3 class="book-title"' + K('mentoring.booking.title') + '>' + T('mentoring.booking.title') + '</h3>' +
            '<p class="book-sub"' + K('mentoring.booking.sub') + '>' + T('mentoring.booking.sub') + '</p>' +
            // click-to-load: nothing comes from Calendly until this is pressed. Without
            // JavaScript it is a plain link that opens the calendar in a new tab.
            '<div class="book-embed" data-embed="' + esc(bookingEmbedUrl(C)) + '" data-title="' + esc(B.frameTitle) + '" data-loading="' + esc(B.loading) + '">' +
              '<a class="btn btn-red book-load" data-mag href="' + esc(L.booking) + '" target="_blank" rel="noopener"><span' + K('mentoring.booking.load') + '>' + T('mentoring.booking.load') + '</span> <span aria-hidden="true">→</span></a>' +
              '<p class="book-note"' + K('mentoring.booking.note') + '>' + T('mentoring.booking.note') + '</p>' +
            '</div>' +
            '<a class="book-fallback" href="' + esc(L.booking) + '" target="_blank" rel="noopener"><span' + K('mentoring.booking.fallback') + '>' + T('mentoring.booking.fallback') + '</span>' +
              ' <span aria-hidden="true">↗</span><span class="sr-only"> (opens in a new tab)</span></a>' +
          '</div>' +
        '</div>' +
      '</section>';

    /* ---------- reviews + visa sponsorship wins ---------- */
    var R = C.reviews, items = R.items || [], wins = (R.wins && R.wins.items) || [];
    /* stars filled to the rating; screen readers hear "Rated 4.8 out of 5" */
    function stars(rating, path) {
      var pct = Math.max(0, Math.min(100, Number(rating) / 5 * 100));
      return '<p class="rv-rating"><span class="stars" aria-hidden="true" style="--fill:' + pct + '%"></span>' +
        '<span class="sr-only">Rated ' + esc(ratingText(rating)) + ' out of 5</span>' +
        '<span class="rv-score" aria-hidden="true"' + K(path) + '>' + esc(Number(rating).toFixed(1)) + '</span></p>';
    }
    function reviewCard(r, i) {
      var base = 'reviews.items.' + i + '.';
      var initial = String(r.name || '?').trim().charAt(0).toUpperCase() || '?';
      return '<figure class="rv">' +
        stars(r.rating, base + 'rating') +
        '<blockquote class="rv-q"' + K(base + 'quote') + '>' + esc(r.quote) + '</blockquote>' +
        '<figcaption class="rv-who"><span class="rv-av" aria-hidden="true">' + esc(initial) + '</span><span>' +
          '<span class="rv-name"' + K(base + 'name') + '>' + esc(r.name) + '</span>' +
          '<span class="rv-role"' + K(base + 'role') + '>' + esc(r.role) + '</span></span></figcaption>' +
        (editing ? '<div class="rv-tools"><button type="button" data-act="rv-left" data-i="' + i + '">Move earlier</button>' +
          '<button type="button" data-act="rv-del" data-i="' + i + '">Remove</button></div>' : '') +
      '</figure>';
    }
    var reviews =
      '<section id="' + ID.reviews + '" class="reviews" aria-labelledby="reviews-title"' + (!items.length && !editing ? ' hidden' : '') + '>' +
        '<div class="reviews-head">' + sectionTitle('reviews-title', 'reviews.title') +
          '<p class="reviews-sub"' + K('reviews.sub') + '>' + T('reviews.sub') + '</p></div>' +
        '<div class="rv-grid">' + items.map(reviewCard).join('') + '</div>' +
        // CSS shows it on phones once main.js has collapsed the grid; without JavaScript every review shows
        '<button type="button" class="btn btn-ghost rv-more"><span' + K('reviews.more') + '>' + T('reviews.more') + '</span></button>' +
        (editing ? '<button type="button" class="btn btn-ghost rv-add" data-act="rv-add">+ Add a review</button>' : '') +
        (wins.length || editing ?
          '<div class="wins" role="group" aria-labelledby="wins-title">' +
            '<h3 id="wins-title" class="wins-title">' + glitch(R.wins.title, 'reviews.wins.title', ' data-float') + accent(R.wins.title) + '</span></h3>' +
            '<div class="wins-grid">' + wins.map(function (w, i) {
              return '<figure class="win"><figcaption class="win-src"' + K('reviews.wins.items.' + i + '.source') + '>' + esc(w.source) + '</figcaption>' +
                '<blockquote class="win-q"' + K('reviews.wins.items.' + i + '.quote') + '>' + esc(w.quote) + '</blockquote></figure>';
            }).join('') + '</div>' +
          '</div>' : '') +
      '</section>';

    var how =
      '<section id="' + ID.how + '" class="how on-red" aria-labelledby="how-title">' +
        sectionTitle('how-title', 'how.title') +
        '<ol class="steps">' + C.how.steps.map(function (s, i) {
          return '<li class="step"><span class="step-num" aria-hidden="true">' + (i + 1) + '</span><h3' + K('how.steps.' + i + '.title') + '>' + esc(s.title) + '</h3>' +
            '<p' + K('how.steps.' + i + '.text') + '>' + esc(s.text) + '</p></li>';
        }).join('') + '</ol>' +
      '</section>';

    var cta =
      '<section id="' + ID.cta + '" class="cta" aria-labelledby="cta-title"><div class="cta-card on-black">' +
        '<img class="cta-mascot" src="' + esc(img.large) + '" alt="" width="128" height="128" loading="lazy">' +
        sectionTitle('cta-title', 'cta.title', 'cta-title') +
        '<p class="cta-sub"' + K('cta.sub') + '>' + T('cta.sub') + '</p>' +
        '<div class="cta-actions"><a class="btn btn-red" data-mag href="' + esc(linkUrl(C, C.cta.primary)) + '"><span' + K('cta.primary.label') + '>' + T('cta.primary.label') + '</span></a>' +
          '<a class="btn btn-outline-white" data-mag href="' + esc(linkUrl(C, C.cta.secondary)) + '"><span' + K('cta.secondary.label') + '>' + T('cta.secondary.label') + '</span></a></div>' +
      '</div></section>';

    var footer =
      '<footer id="footer" class="footer">' +
        '<div class="foot-brand"><img src="' + esc(img.small) + '" alt="" width="40" height="40" loading="lazy"><div><b>' + esc(b.name) + ' ' + esc(b.suffix) + '</b>' +
          '<span class="hand">' + esc(tagline(C)) + '</span></div></div>' +
        '<nav aria-label="Footer"><ul>' + C.footer.links.map(function (l, i) {
          return '<li><a href="' + esc(linkUrl(C, l)) + '" data-scramble' + K('footer.links.' + i + '.label') + '>' + esc(l.label) + '</a></li>';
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
        mentoring + reviews + how + cta +
      '</main>' +
      footer +
      (editable ? '<div class="edit-bar" id="edit-bar" role="region" aria-label="Edit text" hidden></div>' : '');
  }

  root.EDUSPACE_RENDER = { page: page, getP: getP, tagline: tagline };
})(typeof window !== 'undefined' ? window : globalThis);
