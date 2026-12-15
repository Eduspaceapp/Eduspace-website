/* =====================================================================
   Page templates: content (content.js) + mockups (mockups.js) -> HTML.
   Pure string functions, no DOM, so the same code runs:
   - at build time (tools/build.mjs), to pre-render the production page, and
   - in the browser editor (editor.js), to re-render while text is edited.
   The output is the page's finished, static state. main.js adds motion on
   top of it (letter splits, scroll animation) and removes it again.

   EDUSPACE_RENDER.page(content, mockups, opts) -> the inner HTML of #app
   opts.editable  data-k attributes (content paths) + the edit controls
   opts.editing   edit mode is on (raw [[ ]] markers, review edit buttons on the ribbon)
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
  /* a button's address: an outside link ({ link } or { href }) or an in-page target ({ to }) */
  function buttonUrl(C, item) { return item.link || item.href ? linkUrl(C, item) : '#' + anchorId(C, item.to); }
  /* the inline HubSpot meetings page, built from links.booking (no HubSpot script on our
     page). embed=true is HubSpot's own embed mode: the calendar without the page around it. */
  function bookingEmbedUrl(C) {
    var u = String(C.links.booking || '');
    return u + (u.indexOf('?') < 0 ? '?' : '&') + 'embed=true';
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
    /* a ratio like "1:1": one unit that never breaks, with the same space either side of the colon */
    function ratio(text) {
      return editing ? esc(text) : esc(text).replace(/(\d+):(\d+)/g, '<span class="ratio">$1<span class="ratio-colon">:</span>$2</span>');
    }
    function sectionTitle(id, path, cls) {
      var t = getP(C, path);
      return '<h2 id="' + id + '" class="' + (cls || 'section-title') + '">' + glitch(t, path, ' data-float') + accent(t) + '</span></h2>';
    }

    /* The nav: one list of links (C.nav) for every screen size.
       Desktop: a row in the bar. Phones and tablets (JavaScript on): the menu button opens
       the same list as a panel under the bar, with Log in at its foot (main.js). Without
       JavaScript the list stays a row of its own under the bar, so it is always reachable. */
    var nav =
      '<header class="nav" id="nav">' +
        '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-menu" aria-label="Open menu">' +
          '<span class="menu-icon" aria-hidden="true"><i></i><i></i><i></i></span></button>' +
        '<a class="brand" href="' + to('hero') + '" aria-label="' + esc(b.name + ' ' + b.suffix) + ', back to top">' +
          '<img src="' + esc(img.small) + '" alt="" width="36" height="36"><span>' + esc(b.name) + ' <b>' + esc(b.suffix) + '</b></span></a>' +
        '<nav class="nav-links" id="site-menu" aria-label="Primary">' +
          C.nav.map(function (n, i) { return '<a href="' + to(n.to) + '"' + K('nav.' + i + '.label') + '>' + esc(n.label) + '</a>'; }).join('') +
          '<a class="btn btn-red menu-login" href="' + esc(linkUrl(C, C.navAction)) + '">' + T('navAction.label') + '</a></nav>' +
        '<div class="nav-actions">' +
          (editable ? '<button class="pill-btn edit-toggle" type="button" aria-pressed="' + editing + '">' + (editing ? 'Stop editing' : 'Edit text') + '</button>' : '') +
          '<a class="btn btn-red btn-sm" href="' + esc(linkUrl(C, C.navAction)) + '"><span' + K('navAction.label') + '>' + T('navAction.label') + '</span></a></div>' +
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
            '<div class="hero-actions"><a class="btn btn-red" data-mag href="' + esc(buttonUrl(C, h.primary)) + '"><span' + K('hero.primary.label') + '>' + T('hero.primary.label') + '</span></a>' +
              '<a class="btn btn-ghost" data-mag href="' + esc(buttonUrl(C, h.secondary)) + '"><span' + K('hero.secondary.label') + '>' + T('hero.secondary.label') + '</span></a></div>' +
          '</div>' +
          // the proof badge sits above the sheet; in the source it follows the buttons, so on
          // phones (one column) it shows right after them and screen readers meet it there.
          // One sentence, in order: before, number, after ("Worked with 3,000+ job seekers globally").
          // .proof-lead ("Worked with 3,000+") and .proof-after each stay on one line, so on phones
          // the only break is right after the number; main.js counts the number up
          '<div class="hero-art">' +
            (h.proof ? '<p class="proof"><span class="proof-text"><span class="proof-lead">' +
              '<span' + K('hero.proof.before') + '>' + T('hero.proof.before') + '</span> ' +
              '<b class="proof-num"' + K('hero.proof.number') + '>' + T('hero.proof.number') + '</b></span> ' +
              '<span class="proof-after"' + K('hero.proof.after') + '>' + T('hero.proof.after') + '</span></span></p>' : '') +
            '<div class="sheet" aria-hidden="true">' +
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
        '</div>' +
        '<svg class="hero-trail" aria-hidden="true" focusable="false"><defs><mask id="hero-mask" maskUnits="userSpaceOnUse">' +
          '<path class="trail-mask"/></mask></defs><path class="trail" mask="url(#hero-mask)"/></svg>' +
        '<div class="scroll-cue" aria-hidden="true"><span class="hand">' + esc(h.scrollNote) + '</span><i></i></div>' +
      '</div></section>';

    /* ---------- the red ribbon: every review card, each quote in full ----------
       One real list of cards (screen readers: name, role, rating, quote) and, for the
       endless loop, one copy hidden from screen readers. Without motion (no JavaScript,
       "reduce motion", edit mode) it is a static row to scroll by hand. The view is
       focusable, so keyboard users can stop it and scroll it. */
    var R = C.reviews, items = R.items || [];
    /* stars filled to the rating; screen readers hear "Rated 4.8 out of 5" */
    function stars(rating, path, k) {
      var pct = Math.max(0, Math.min(100, Number(rating) / 5 * 100));
      return '<p class="rv-rating"><span class="stars" aria-hidden="true" style="--fill:' + pct + '%"></span>' +
        '<span class="sr-only">Rated ' + esc(ratingText(rating)) + ' out of 5</span>' +
        '<span class="rv-score" aria-hidden="true"' + k(path) + '>' + esc(Number(rating).toFixed(1)) + '</span></p>';
    }
    /* "Kavya Bantupalli" -> "KB": first and last word of the name */
    function initials(name) {
      var w = String(name || '').trim().split(/\s+/).filter(Boolean);
      if (!w.length) return '?';
      return (w[0].charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : '')).toUpperCase();
    }
    function reviewCard(r, i, copy) {
      var base = 'reviews.items.' + i + '.', k = copy ? function () { return ''; } : K;
      return '<li class="rb"><figure class="rv">' +
        '<figcaption class="rv-who"><span class="rv-av" aria-hidden="true">' + esc(initials(r.name)) + '</span><span class="rv-id">' +
          '<span class="rv-name"' + k(base + 'name') + '>' + esc(r.name) + '</span>' +
          '<span class="rv-role"' + k(base + 'role') + '>' + esc(r.role) + '</span></span></figcaption>' +
        stars(r.rating, base + 'rating', k) +
        '<blockquote class="rv-q"' + k(base + 'quote') + '>' + esc(r.quote) + '</blockquote>' +
        (editing ? '<div class="rv-tools"><button type="button" data-act="rv-left" data-i="' + i + '">Move earlier</button>' +
          '<button type="button" data-act="rv-del" data-i="' + i + '">Remove</button></div>' : '') +
      '</figure></li>';
    }
    var ribbon =
      '<div class="ribbon" id="ribbon"' + (!items.length && !editing ? ' hidden' : '') + '>' +
        '<section class="ribbon-view" tabindex="0" aria-labelledby="ribbon-title">' +
          '<h2 id="ribbon-title" class="sr-only">' + T('reviews.ribbonTitle') + '</h2>' +
          '<div class="ribbon-move">' +
            '<ul class="ribbon-list">' + items.map(function (r, i) { return reviewCard(r, i, false); }).join('') + '</ul>' +
            (editing ? '' : '<ul class="ribbon-list ribbon-copy" aria-hidden="true">' + items.map(function (r, i) { return reviewCard(r, i, true); }).join('') + '</ul>') +
          '</div>' +
        '</section>' +
        (editing ? '<button type="button" class="btn btn-ghost rv-add" data-act="rv-add">+ Add a review</button>' : '') +
      '</div>';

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
              '<h3 id="t-' + esc(t.id) + '" class="chapter-title' + (t.name.length > 24 ? ' is-long' : '') + '" data-reveal>' + glitch(t.name, p + 'name', ' data-float') + esc(t.name) + '</span>' +
                (t.comingSoon ? ' <span class="badge-soon">Coming soon</span>' : '') + '</h3>' +
              '<p class="chapter-summary" data-reveal' + K(p + 'summary') + '>' + esc(t.summary) + '</p>' +
              '<ul class="points" data-reveal>' + t.points.map(function (pt, j) { return '<li' + K(p + 'points.' + j) + '>' + esc(pt) + '</li>'; }).join('') + '</ul>' +
              (t.cta ? '<a class="btn btn-red" data-mag data-reveal href="' + esc(t.link ? L[t.link] : (t.href || L.signup)) + '"><span' + K(p + 'cta') + '>' + esc(t.cta) + '</span> <span aria-hidden="true">→</span></a>'
                     : '<p class="soon-note" data-reveal>We are putting the finishing touches on this one.</p>') +
            '</div>' +
            '<div class="chapter-panel" aria-hidden="true"><span class="panel-num">' + esc(t.number) + '</span>' + (mock ? mock.html : '') + '</div>' +
          '</article>';
        }).join('') +
      '</section>';

    /* ---------- 1 to 1 Expert Guidance ---------- */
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
          '</div>' +
          '<div class="book-card" id="book">' +
            '<img class="book-mascot" src="' + esc(img.small) + '" alt="" width="56" height="56" loading="lazy">' +
            '<h3 class="book-title"' + K('mentoring.booking.title') + '>' + ratio(B.title) + '</h3>' +
            '<p class="book-sub"' + K('mentoring.booking.sub') + '>' + T('mentoring.booking.sub') + '</p>' +
            // click-to-load: nothing comes from HubSpot until this is pressed. Without
            // JavaScript it is a plain link that opens the calendar in a new tab.
            '<div class="book-embed" data-embed="' + esc(bookingEmbedUrl(C)) + '" data-title="' + esc(B.frameTitle) + '" data-loading="' + esc(B.loading) + '">' +
              '<a class="btn btn-red book-load" data-mag href="' + esc(L.booking) + '" target="_blank" rel="noopener"><span' + K('mentoring.booking.load') + '>' + T('mentoring.booking.load') + '</span> <span aria-hidden="true">→</span></a>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</section>';

    /* ---------- Reviews: the visa sponsorship wins (the review cards run on the ribbon) ---------- */
    var wins = (R.wins && R.wins.items) || [];
    var reviews =
      '<section id="' + ID.reviews + '" class="reviews" aria-labelledby="reviews-title"' + (!wins.length && !editing ? ' hidden' : '') + '>' +
        '<div class="wins">' +
          '<h2 id="reviews-title" class="wins-title">' + glitch(R.wins.title, 'reviews.wins.title', ' data-float') + accent(R.wins.title) + '</span></h2>' +
          '<div class="wins-grid">' + wins.map(function (w, i) {
            return '<figure class="win"><figcaption class="win-src"' + K('reviews.wins.items.' + i + '.source') + '>' + esc(w.source) + '</figcaption>' +
              '<blockquote class="win-q"' + K('reviews.wins.items.' + i + '.quote') + '>' + esc(w.quote) + '</blockquote></figure>';
          }).join('') + '</div>' +
          (R.wins.note ? '<p class="wins-note"' + K('reviews.wins.note') + '>' + T('reviews.wins.note') + '</p>' : '') +
        '</div>' +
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
        '<div class="cta-actions"><a class="btn btn-red" data-mag="soft" href="' + esc(linkUrl(C, C.cta.primary)) + '"><span' + K('cta.primary.label') + '>' + T('cta.primary.label') + '</span></a>' +
          (C.cta.secondary ? '<a class="btn btn-outline-white" data-mag="soft" href="' + esc(linkUrl(C, C.cta.secondary)) + '"><span' + K('cta.secondary.label') + '>' + T('cta.secondary.label') + '</span></a>' : '') + '</div>' +
      '</div></section>';

    var footer =
      '<footer id="footer" class="footer">' +
        '<div class="foot-brand"><img src="' + esc(img.small) + '" alt="" width="40" height="40" loading="lazy"><div><b>' + esc(b.name) + ' ' + esc(b.suffix) + '</b>' +
          '<span class="hand">' + esc(tagline(C)) + '</span></div></div>' +
        '<nav aria-label="Footer"><ul>' + C.footer.links.map(function (l, i) {
          return '<li><a href="' + esc(linkUrl(C, l)) + '"' + K('footer.links.' + i + '.label') + '>' + esc(l.label) + '</a></li>';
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
