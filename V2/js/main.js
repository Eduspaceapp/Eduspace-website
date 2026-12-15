/* =====================================================================
   Eduspace AI landing page: runtime (motion + interactions)
   The page's HTML already exists when this runs: pre-rendered by the build
   (production) or rendered by editor.js (preview). This file only adds
   motion on top of it, and removes it again:

   - enhance   letters and words are split for motion.
               Every split keeps a plain-text copy for screen readers.
   - hero      the proof badge counts up; the resume sheet folds into a paper
               plane, breaks through the notebook's red margin line and flies
               off the page (pinned)
   - ribbon    the review cards run sideways at reading speed (CSS); the band never moves
   - journey   the plane follows a dotted red trail through every tool
   - mockups   each tool mockup plays its own workflow, scrubbed by scroll
   - guidance  the 1 to 1 steps' red line draws in with scroll
   - hover     letters/words float, headlines glitch, links scramble,
               buttons are magnetic, mockups tilt, a red cursor ring follows
   Always on (with or without motion): the one in-page scroll helper, the
   phone/tablet menu, the click-to-load booking calendar and tap-to-pause on
   the review ribbon.

   Motion always plays. Static page (no motion) only while the editor holds
   it (EDUSPACE_APP.refresh({ hold: true })) or if GSAP is missing.
   Debug (preview only, removed from the production build):
   ?p=0.5 freezes the hero at that progress; ?y=1200 scrolls there.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.EDUSPACE_SHARED;
  var M = window.EDUSPACE_MOCKUPS || {};
  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var esc = S.esc;

  // debug URL options: the production build replaces window.EDUSPACE_DEV with false,
  // so the minifier removes them; in the preview it is undefined, so they work
  var DEBUG_P = window.EDUSPACE_DEV !== false && new URLSearchParams(location.search).has('p');
  var DEBUG = window.EDUSPACE_DEV !== false && (DEBUG_P || new URLSearchParams(location.search).has('y'));

  var hasGsap = !!(window.gsap && window.ScrollTrigger && window.MotionPathPlugin);
  // ignoreMobileResize: the phone's address bar showing/hiding does not re-measure the
  // page mid-scroll, so touch scrolling stays smooth
  if (hasGsap) { gsap.registerPlugin(ScrollTrigger, MotionPathPlugin); ScrollTrigger.config({ ignoreMobileResize: true }); }
  var FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  // the shared breakpoints (js/shared.js): below DESKTOP the page is one column with the menu button
  var DESKTOP = '(min-width: ' + S.BP.desktop + 'px)', COMPACT = '(max-width: ' + (S.BP.desktop - 1) + 'px)';
  // the review ribbon's speed, in px per second: the one number to change (52 = 30% faster than
  // the first 40, still slow enough to read a card as it passes). "Reduce motion" stops it (css).
  var RIBBON_SPEED = 52;
  var held = false;   // the editor holds the page still while text is edited
  var heroTL = null, mm = null;

  /* the hero waits hidden until its intro starts (html.intro, set in <head>) */
  function reveal() { root.classList.remove('intro'); }

  /* =====================================================================
     1. ENHANCE: split text for motion, keeping it readable for everyone.
     Each returns an undo function, run when motion stops.
     ===================================================================== */
  /* a plain copy for screen readers + an aria-hidden copy to animate */
  function dual(el, visualHTML) {
    var before = el.innerHTML, text = el.textContent;
    el.innerHTML = '<span class="sr-only">' + esc(text) + '</span><span class="vis" aria-hidden="true">' + visualHTML + '</span>';
    return function () { el.innerHTML = before; };
  }
  function letters(el) {
    return dual(el, Array.from(el.textContent).map(function (c) { return c === ' ' ? ' ' : '<span class="ch">' + esc(c) + '</span>'; }).join(''));
  }
  /* words wrapped in .fw, keeping inner markup such as the red accent */
  function words(el) {
    var copy = el.cloneNode(true);
    var walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement('span');
        s.className = 'fw';
        s.textContent = part;
        frag.appendChild(s);
      });
      node.parentNode.replaceChild(frag, node);
    });
    return dual(el, copy.innerHTML);
  }
  /* the manifesto: one span per word, each lit up by scroll */
  function manifestoWords(el) {
    var before = el.innerHTML, list = [];
    var vis = document.createElement('span');
    vis.setAttribute('aria-hidden', 'true');
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      var extra = node.nodeType === 1 ? ' ' + node.className : '';
      node.textContent.split(/\s+/).filter(Boolean).forEach(function (w) {
        var s = document.createElement('span');
        s.className = 'wd' + extra;
        s.textContent = w;
        vis.appendChild(s);
        vis.appendChild(document.createTextNode(' '));
        list.push(s);
      });
    });
    var sr = document.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = el.textContent.replace(/\s+/g, ' ').trim();
    el.replaceChildren(sr, vis);
    return { words: list, undo: function () { el.innerHTML = before; } };
  }

  /* the badge's number counts up from 0 ("3,000+": 0 ... 3,000, then the "+").
     el is the aria-hidden copy (screen readers hear the final number once); its width is
     held at the final width so the badge does not grow while counting */
  function countUp(el, delay) {
    var final = el.textContent, target = parseFloat(final.replace(/,/g, '')), o = { v: 0 };
    if (!(target > 0)) return;
    el.style.display = 'inline-block';
    el.style.minWidth = el.offsetWidth + 'px';
    gsap.to(o, { v: target, duration: 1.6, delay: delay, ease: 'power2.out',
      onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString('en-US'); },
      onComplete: function () { el.textContent = final; } });
  }

  /* =====================================================================
     2. GEOMETRY: hero flight and journey trail, measured from the layout
     ===================================================================== */
  function offsetWithin(el, ancestor) {
    var x = 0, y = 0, n = el;
    while (n && n !== ancestor) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x: x, y: y };
  }
  function centerWithin(el, ancestor) {
    var p = offsetWithin(el, ancestor);
    return { x: p.x + el.offsetWidth / 2, y: p.y + el.offsetHeight / 2 };
  }
  /* a "reveal" dash for a mask path, in real pixels: offset = length hides it, 0 shows it all */
  function dashFor(path, shown) {
    var len = path.getTotalLength();
    path.style.strokeDasharray = len + ' ' + (len + 1);
    path.style.strokeDashoffset = shown ? 0 : len;
    return len;
  }
  function curve(points, curviness) {
    return MotionPathPlugin.rawPathToString(MotionPathPlugin.arrayToRawPath(points, { curviness: curviness || 1 }));
  }

  /* journey trail: through the manifesto and every tool's number badge */
  function journeyPoints(mobile) {
    var journey = $('.journey');
    var W = journey.offsetWidth, H = journey.offsetHeight;
    var nodes = $$('.node-badge').map(function (n) { return centerWithin(n, journey); });
    var m = $('.manifesto');
    var mY = offsetWithin(m, journey).y + m.offsetHeight * 0.45;
    var startX = mobile ? nodes[0].x : W / 2;
    var pts = [{ x: startX, y: 0 }, { x: mobile ? startX : W * 0.9, y: mY }].concat(nodes);
    pts.push({ x: mobile ? startX : W / 2, y: H });
    return pts;
  }
  function journeyD(pts) {
    var d = 'M' + pts[0].x + ' ' + pts[0].y;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dy = (b.y - a.y) * 0.5;
      d += ' C' + a.x + ' ' + (a.y + dy) + ' ' + b.x + ' ' + (b.y - dy) + ' ' + b.x + ' ' + b.y;
    }
    return d;
  }
  function drawJourney(mobile) {
    var journey = $('.journey'), jSvg = $('.journey-svg');
    var W = journey.offsetWidth, H = journey.offsetHeight;
    jSvg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    jSvg.setAttribute('width', W);
    jSvg.setAttribute('height', H);
    var maskEl = $('#journey-mask');
    maskEl.setAttribute('x', -50); maskEl.setAttribute('y', -50);
    maskEl.setAttribute('width', W + 100); maskEl.setAttribute('height', H + 100);
    var d = journeyD(journeyPoints(mobile));
    $('.journey-trail').setAttribute('d', d);
    $('.journey-mask').setAttribute('d', d);
    return dashFor($('.journey-mask'), true);
  }

  /* hero flight path (stage coordinates) */
  function heroFlight(mobile) {
    var stage = $('.hero-stage'), paper = $('.paper');
    var W = stage.clientWidth, H = stage.clientHeight;
    var p0 = centerWithin(paper, stage);
    var marginX = $('.m-top').offsetLeft;
    var exitX = mobile ? journeyPoints(true)[0].x : W / 2;
    var pts = mobile
      ? [p0, { x: W * 0.82, y: H * 0.24 }, { x: W * 0.45, y: H * 0.16 }, { x: marginX, y: H * 0.42 }, { x: W * 0.4, y: H * 0.72 }, { x: exitX, y: H + 40 }]
      : [p0, { x: W * 0.9, y: H * 0.2 }, { x: W * 0.55, y: H * 0.1 }, { x: marginX, y: H * 0.42 }, { x: W * 0.3, y: H * 0.78 }, { x: exitX, y: H + 40 }];
    return { abs: pts, rel: pts.map(function (p) { return { x: p.x - p0.x, y: p.y - p0.y }; }), W: W, H: H };
  }
  function setHeroTrail(f) {
    var svg = $('.hero-trail');
    svg.setAttribute('viewBox', '0 0 ' + f.W + ' ' + f.H);
    var mask = $('#hero-mask');
    mask.setAttribute('x', -100); mask.setAttribute('y', -100);
    mask.setAttribute('width', f.W + 200); mask.setAttribute('height', f.H + 300);
    var d = curve(f.abs, 1.2);
    $('.hero-trail .trail').setAttribute('d', d);
    $('.trail-mask').setAttribute('d', d);
    return dashFor($('.trail-mask'), false);
  }
  function startAngle(rel) {
    var a = rel[1];
    return Math.atan2(a.y, a.x) * 180 / Math.PI + S.PLANE_ANGLE;
  }

  /* Lenis smooth scrolling (mouse/trackpad only; touch keeps native scrolling) */
  var lenis = null;
  function startLenis() {
    if (DEBUG || !window.Lenis || matchMedia('(pointer: coarse)').matches) return null;
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    var tick = function (t) { lenis.raf(t * 1000); };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return function () { gsap.ticker.remove(tick); gsap.ticker.lagSmoothing(500, 33); lenis.destroy(); lenis = null; };
  }

  /* THE in-page scroll helper, used by every #link on the page (nav, hero buttons,
     tool index, skip link, brand). The fixed nav's height is the target's CSS
     scroll-margin-top, so both ways land in the same place:
     - mouse (Lenis running): Lenis scrolls to the target's top minus that margin
     - touch, or no Lenis: the browser's own smooth scrollIntoView, which applies it
     Without JavaScript the links are plain anchors and CSS still applies the margin. */
  function scrollToTarget(el, instant) {
    if (!el.matches('a, button, input, textarea, select, [tabindex]')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });   // keyboard and screen-reader users continue from the target
    if (lenis) {
      var margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      lenis.scrollTo(el.getBoundingClientRect().top + window.scrollY - margin, { immediate: !!instant, duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'start' });
    }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || root.classList.contains('editing')) return;
    var target = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
    if (!target) return;
    e.preventDefault();
    setMenu(false, false);   // a link in the open menu: close it first (the page can scroll again)
    scrollToTarget(target);
  });

  /* =====================================================================
     MENU (phones and tablets): the menu button opens the nav's own link list
     (#site-menu) as a panel under the bar (css html.menu-open). While open, the
     page behind does not scroll and Tab stays inside the bar and the panel.
     Closes with the button, Escape, a tap outside, a link, or a desktop-wide window.
     ===================================================================== */
  var menuBtn = $('.menu-btn'), menu = $('#site-menu'), menuOpen = false;
  function setMenu(open, returnFocus) {
    if (!menuBtn || !menu || open === menuOpen) return;
    menuOpen = open;
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
    if (open) $('a', menu).focus();
    // closed: focus never stays on a hidden link (a link tap then moves it to its section)
    else if (returnFocus || menu.contains(document.activeElement)) menuBtn.focus();
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('.menu-btn')) setMenu(!menuOpen, true);
    else if (menuOpen && !e.target.closest('#site-menu')) setMenu(false, false);
  });
  document.addEventListener('keydown', function (e) {
    if (!menuOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); setMenu(false, true); return; }
    if (e.key !== 'Tab') return;
    var stops = [menuBtn].concat($$('a', menu)), i = stops.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); stops[stops.length - 1].focus(); }
    else if (!e.shiftKey && (i === stops.length - 1 || i < 0)) { e.preventDefault(); stops[0].focus(); }
  });
  matchMedia(DESKTOP).addEventListener('change', function (q) { if (q.matches) setMenu(false, false); });

  /* =====================================================================
     BOOKING: the HubSpot calendar loads only when asked (privacy: no request
     to HubSpot and no cookies before the click). The button is a real link to
     the calendar, so without JavaScript it opens it in a new tab instead.
     ===================================================================== */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.book-load');
    if (!btn || root.classList.contains('editing')) return;
    var box = btn.closest('.book-embed');
    e.preventDefault();
    var frame = document.createElement('iframe');
    frame.className = 'book-frame';
    frame.src = box.getAttribute('data-embed');
    frame.title = box.getAttribute('data-title');
    frame.setAttribute('loading', 'lazy');
    box.replaceChildren(frame);
    box.classList.add('is-loaded');
    box.closest('.book-card').classList.add('is-open');
    frame.focus();
    if (hasGsap) ScrollTrigger.refresh();   // the page grew: re-measure the scroll animations below
  });

  /* =====================================================================
     RIBBON: hovering or focusing it pauses it (CSS); on touch, a tap pauses it
     and the next tap lets it run again. A swipe scrolls the page as usual
     (the browser cancels the pointer, so no pointerup arrives).
     ===================================================================== */
  document.addEventListener('pointerup', function (e) {
    if (e.pointerType === 'mouse') return;
    var view = e.target.closest && e.target.closest('.ribbon-view');
    if (view) view.classList.toggle('is-paused');
  });
  /* the loop lasts as long as one list takes to pass at RIBBON_SPEED */
  function ribbonPace() {
    var list = $('.ribbon-list'), move = $('.ribbon-move');
    if (list && move) move.style.setProperty('--ribbon-time', Math.round(list.offsetWidth / RIBBON_SPEED) + 's');
  }

  /* =====================================================================
     3. HOVER INTERACTIONS (all removed again by cleanup)
     ===================================================================== */
  var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=/<>?!';
  function scramble(vis) {
    if (vis.getAttribute('data-busy')) return;
    var final = vis.textContent, frame = 0, total = 14;
    vis.setAttribute('data-busy', '1');
    var id = setInterval(function () {
      frame++;
      var shown = Math.floor(final.length * frame / total);
      vis.textContent = final.split('').map(function (ch, i) {
        return i < shown || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }).join('');
      if (frame >= total) { clearInterval(id); vis.textContent = final; vis.removeAttribute('data-busy'); }
    }, 28);
  }
  function on(el, type, fn, offs) { el.addEventListener(type, fn); offs.push(function () { el.removeEventListener(type, fn); }); }

  function interactions(offs) {
    // scramble: kickers, tool chips (only the aria-hidden copy changes)
    $$('[data-scramble]').forEach(function (el) {
      offs.push(dual(el, esc(el.textContent)));
      var vis = $('.vis', el);
      on(el, 'pointerenter', function () { scramble(vis); }, offs);
    });

    // the hero's red line glitches on its own every few seconds
    var auto = $('[data-auto-glitch]');
    if (auto) {
      var gid = setInterval(function () {
        auto.classList.add('is-glitching');
        setTimeout(function () { auto.classList.remove('is-glitching'); }, 480);
      }, 3600);
      offs.push(function () { clearInterval(gid); auto.classList.remove('is-glitching'); });
    }

    if (!FINE) return;
    root.classList.add('fine');
    offs.push(function () { root.classList.remove('fine', 'has-pointer'); });

    // red cursor ring
    var ring = $('.cursor'), dot = $('.cursor-dot');
    var rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
    var dx = gsap.quickTo(dot, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot, 'y', { duration: 0.08 });
    on(window, 'pointermove', function (e) {
      rx(e.clientX); ry(e.clientY); dx(e.clientX); dy(e.clientY);
      root.classList.add('has-pointer');
      ring.classList.toggle('is-big', !!(e.target.closest && e.target.closest('a, button, .rv, .win, .chapter-panel, .step, .m-service')));
    }, offs);

    // magnetic buttons and chips
    $$('[data-mag]').forEach(function (el) {
      var xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      var yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
      var k = el.getAttribute('data-mag') === 'soft' ? 0.3 : 1;   // the final section's buttons move less
      on(el, 'pointermove', function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3 * k);
        yTo((e.clientY - r.top - r.height / 2) * 0.4 * k);
      }, offs);
      on(el, 'pointerleave', function () { xTo(0); yTo(0); }, offs);
    });

    // mockups tilt towards the pointer
    $$('.chapter-panel').forEach(function (panel) {
      var mk = $('.mk', panel);
      if (!mk) return;
      gsap.set(mk, { transformPerspective: 900 });
      var rX = gsap.quickTo(mk, 'rotationX', { duration: 0.6, ease: 'power3' });
      var rY = gsap.quickTo(mk, 'rotationY', { duration: 0.6, ease: 'power3' });
      on(panel, 'pointermove', function (e) {
        var r = panel.getBoundingClientRect();
        rY(((e.clientX - r.left) / r.width - 0.5) * 14);
        rX(-((e.clientY - r.top) / r.height - 0.5) * 12);
      }, offs);
      on(panel, 'pointerleave', function () { rX(0); rY(0); }, offs);
    });
  }

  /* =====================================================================
     4. MOTION
     ===================================================================== */
  function build() {
    if (!hasGsap) { reveal(); return; }
    mm = gsap.matchMedia();
    mm.add({ desktop: DESKTOP, mobile: COMPACT }, function (ctx) {
      var mobile = ctx.conditions.mobile;
      if (held) {
        drawJourney(mobile);           // static: the whole trail is drawn, no plane
        reveal();
        return;
      }
      root.classList.add('motion');
      var offs = [];

      /* ---- enhance the text first, so every measurement sees the final layout ---- */
      $$('[data-letters]').forEach(function (el) { offs.push(letters(el)); });
      $$('[data-float]').forEach(function (el) { offs.push(words(el)); });
      var man = manifestoWords($('.manifesto-text'));
      offs.push(man.undo);
      var proofNum = $('.proof-num');
      if (proofNum) {
        offs.push(dual(proofNum, esc(proofNum.textContent)));   // screen readers hear the final number once
        proofNum = $('.vis', proofNum);
      }
      ribbonPace();

      var stopLenis = startLenis();
      var stage = $('.hero-stage'), paper = $('.paper'), pieces = $$('.paper .piece');
      var journey = $('.journey'), jPath = $('.journey-trail'), jMask = $('.journey-mask'), jPlane = $('.journey-plane');

      /* ---- intro ---- */
      if (!DEBUG) {
        gsap.from('.hero-title .li', { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.1, delay: 0.15 });
        gsap.from(['.hero-hello', '.hero-sub', '.hero-actions', '.proof'], { opacity: 0, y: 16, duration: 0.9, ease: 'power3.out', stagger: 0.1, delay: 0.45 });
        if (proofNum) countUp(proofNum, 0.9);
        gsap.from('.underline', { scaleX: 0, transformOrigin: '0% 50%', duration: 0.9, ease: 'power2.inOut', delay: 0.9 });
        gsap.from(paper, { y: 60, rotation: 14, opacity: 0, duration: 1.3, ease: 'power3.out', delay: 0.3 });
        gsap.from(['.note-sheet', '.scroll-cue'], { opacity: 0, duration: 0.8, delay: 1.3, stagger: 0.15 });
      }
      reveal();   // the intro's start states are set, so the hero can be shown

      /* ---- hero: fold, break the margin, fly ---- */
      var flight = heroFlight(mobile);
      var heroLen = setHeroTrail(flight);
      var jLen = drawJourney(mobile);
      gsap.set(jPlane, { autoAlpha: 0 });

      heroTL = gsap.timeline({
        defaults: { ease: 'none' },
        paused: DEBUG_P,
        scrollTrigger: DEBUG_P ? undefined : {
          trigger: stage, start: 'top top', end: mobile ? '+=130%' : '+=160%',
          pin: true, scrub: mobile ? 0.4 : 0.8, anticipatePin: 1, invalidateOnRefresh: true
        }
      });

      heroTL
        .to(['.scroll-cue', '.note-sheet'], { opacity: 0, duration: 0.2 }, 0)
        // the sheet straightens and its resume content fades
        .fromTo(paper, { rotation: 6, scale: 1 }, { rotation: startAngle(flight.rel), scale: mobile ? 0.8 : 0.75, duration: 0.9, ease: 'power2.inOut' }, 0)
        .to('.sheet-details', { opacity: 0, duration: 0.3 }, 0.1);
      // fold: each piece morphs into its part of the plane and takes its wing tone
      pieces.forEach(function (pc, i) {
        heroTL.fromTo(pc, { attr: { points: S.SHEET[i] }, fill: '#ffffff', stroke: '#e6e6e6' },
          { attr: { points: S.PLANE[i] }, fill: S.PLANE_FILL[i], stroke: '#ffffff', duration: 0.6, ease: 'power2.inOut' }, 0.3 + i * 0.08);
      });
      heroTL
        // a little shake as the fold "clicks", like a glitch
        .to(paper, { x: 6, duration: 0.04, repeat: 5, yoyo: true }, 0.8)
        // fly: loop up, cross the margin (which breaks open), swoop down and off the page
        .addLabel('fly', 1.05)
        .to(paper, {
          motionPath: { path: flight.rel, curviness: 1.2, autoRotate: S.PLANE_ANGLE },
          duration: 2, ease: 'none'
        }, 'fly')
        .to(paper, { scale: mobile ? 0.22 : 0.18, duration: 2, ease: 'power1.in' }, 'fly')
        .fromTo('.trail-mask', { strokeDashoffset: heroLen }, { strokeDashoffset: 0, duration: 2 }, 'fly')
        .to('.m-top', { scaleY: 0.82, duration: 0.3, ease: 'back.out(3)' }, 'fly+=1.05')
        .to('.m-bot', { scaleY: 0.86, duration: 0.3, ease: 'back.out(3)' }, 'fly+=1.05')
        .fromTo('.note-gap', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3 }, 'fly+=1.15')
        .to(['.hero-copy', '.proof'], { opacity: 0.12, duration: 0.7 }, 'fly+=0.6')
        .set(paper, { visibility: 'hidden' }, 'fly+=2')   // not autoAlpha: it would record the intro's opacity 0 and stay hidden on the way back
        .set(jPlane, { autoAlpha: 1 }, 'fly+=2');

      /* ---- journey: the plane follows the trail through every tool, leaving puffs ---- */
      var last = null;
      function puff() {
        var x = gsap.getProperty(jPlane, 'x') + 29, y = gsap.getProperty(jPlane, 'y') + 29;
        if (last && Math.abs(x - last.x) + Math.abs(y - last.y) < 36) return;
        last = { x: x, y: y };
        if ($$('.jp-puff').length > 24) return;
        var p = document.createElement('span');
        p.className = 'jp-puff';
        journey.appendChild(p);
        gsap.fromTo(p, { x: x, y: y, scale: 1, opacity: 0.9 }, { scale: 0.2, opacity: 0, duration: 1.1, ease: 'power1.out', onComplete: function () { p.remove(); } });
      }
      offs.push(function () { $$('.jp-puff').forEach(function (p) { p.remove(); }); });
      gsap.timeline({ onUpdate: puff, scrollTrigger: { trigger: journey, start: 'top center', end: 'bottom center', scrub: 0.6, invalidateOnRefresh: true } })
        .fromTo(jMask, { strokeDashoffset: jLen }, { strokeDashoffset: 0, ease: 'none' }, 0)
        .to(jPlane, { motionPath: { path: jPath, align: jPath, alignOrigin: [0.5, 0.5], autoRotate: S.PLANE_ANGLE }, ease: 'none' }, 0);

      // number badges light up as the plane passes them
      $$('.node-badge').forEach(function (n) {
        ScrollTrigger.create({ trigger: n, start: 'center center', end: 'max', toggleClass: { targets: n, className: 'is-reached' } });
      });

      /* ---- scroll progress ---- */
      var bar = $('.progress');
      ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { gsap.set(bar, { scaleX: s.progress }); } });
      offs.push(function () { gsap.set(bar, { scaleX: 0 }); });

      /* ---- manifesto: words light up as you read ---- */
      gsap.fromTo(man.words, { opacity: 0.18 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: '.manifesto-text', start: 'top 80%', end: 'bottom 50%', scrub: true }
      });
      gsap.from('.tool-index a', { y: 20, opacity: 0, stagger: 0.05, duration: 0.5, ease: 'power2.out',
        scrollTrigger: { trigger: '.tool-index', start: 'top 85%' } });

      /* ---- tool chapters ---- */
      $$('.chapter').forEach(function (ch) {
        gsap.from($$('[data-reveal]', ch), { y: 28, opacity: 0, stagger: 0.07, duration: 0.6, ease: 'power3.out',
          scrollTrigger: { trigger: ch, start: 'top 78%' } });
        var panel = $('.chapter-panel', ch);
        gsap.fromTo(panel, { y: 50, rotation: ch.classList.contains('is-flip') ? -2 : 2 }, { y: 0, rotation: 0, ease: 'none',
          scrollTrigger: { trigger: panel, start: 'top bottom', end: 'center center', scrub: true } });
        var mock = M[ch.getAttribute('data-mock')];
        if (mock && mock.animate) {
          var tl = gsap.timeline({ defaults: { ease: 'none' },
            scrollTrigger: { trigger: panel, start: 'top 78%', end: 'bottom 72%', scrub: 0.6, invalidateOnRefresh: true } });
          mock.animate(tl, $('.mk', panel));
        }
      });

      /* ---- 1 to 1 expert guidance: the red line draws through the steps as you scroll ---- */
      gsap.from(['.m-kicker', '.mentoring .section-title', '.m-intro'], { y: 30, opacity: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '.mentoring', start: 'top 75%' } });
      gsap.fromTo('.m-seg', { scaleY: 0 }, { scaleY: 1, ease: 'none', stagger: 0.5, scrollTrigger: { trigger: '.m-steps', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } });
      $$('.m-step').forEach(function (st) {
        ScrollTrigger.create({ trigger: st, start: 'top 70%', end: 'max', toggleClass: { targets: st, className: 'is-reached' } });
      });
      gsap.from('.m-service', { y: 24, opacity: 0, stagger: 0.06, duration: 0.5, ease: 'power3.out', scrollTrigger: { trigger: '.m-services', start: 'top 85%' } });
      gsap.from('.book-card', { y: 60, rotation: 2, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.book-card', start: 'top 85%' } });

      /* ---- reviews, how it works, final call to action ---- */
      gsap.from('.wins-title', { y: 30, opacity: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '.reviews', start: 'top 80%' } });
      $$('.win').forEach(function (card, i) {
        gsap.from(card, { y: 36, opacity: 0, duration: 0.6, delay: (i % 3) * 0.06, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 92%' } });
      });
      gsap.from('.step', { y: 40, opacity: 0, stagger: 0.12, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '.steps', start: 'top 85%' } });
      gsap.from('.cta-mascot', { y: 60, rotation: -12, scale: 0.6, opacity: 0, duration: 0.9, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.cta', start: 'top 75%' } });
      gsap.from(['.cta-title', '.cta-sub', '.cta-actions'], { y: 30, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.cta', start: 'top 70%' } });

      interactions(offs);

      return function cleanup() {
        if (stopLenis) stopLenis();
        // undo in reverse: the text splits are restored last-in, first-out
        offs.reverse().forEach(function (f) { f(); });
        root.classList.remove('motion');
        heroTL = null;
      };
    });
  }

  /* =====================================================================
     5. PAGE STATE: year, rebuilds
     ===================================================================== */
  function syncPage() {
    var year = $('.copy-year');
    if (year) year.textContent = new Date().getFullYear();
  }

  /* stop motion, optionally change the page, start again.
     opts.hold    true/false: hold the page still (the editor) or release it
     opts.mutate  function that re-renders the page while motion is stopped */
  function refresh(opts) {
    opts = opts || {};
    var y = window.scrollY;
    if (mm) { mm.revert(); mm = null; }
    if (typeof opts.hold === 'boolean') held = opts.hold;
    if (opts.mutate) opts.mutate();
    syncPage();
    build();
    if (hasGsap) ScrollTrigger.refresh();
    if (opts.mutate) window.scrollTo(0, Math.min(y, document.documentElement.scrollHeight));
  }
  window.EDUSPACE_APP = { refresh: refresh };

  // paths depend on layout: rebuild after a real width change (not the mobile URL-bar resize)
  var lastW = window.innerWidth, resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      refresh();
    }, 250);
  });

  /* ---------- start once fonts and images have laid out ---------- */
  syncPage();
  var started = false;
  function start() {
    if (started) return;
    started = true;
    build();
    if (!hasGsap) return;
    ScrollTrigger.refresh();
    // opened with #section in the address: the pinned hero changed the layout, so land again
    var hashTarget = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (hashTarget) scrollToTarget(hashTarget, true);
    if (window.EDUSPACE_DEV === false || !DEBUG) return;   // production: always returns here
    var params = new URLSearchParams(location.search);
    if (DEBUG_P) { if (heroTL) heroTL.progress(parseFloat(params.get('p'))); return; }
    window.scrollTo(0, parseFloat(params.get('y')) || 0);
    ScrollTrigger.update();
    ScrollTrigger.getAll().forEach(function (t) { var tw = t.getTween && t.getTween(); if (tw) tw.progress(1); });
  }
  var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  ready.then(function () { if (document.readyState === 'complete') start(); else window.addEventListener('load', start); });
})();
