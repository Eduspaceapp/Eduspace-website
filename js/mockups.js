/* =====================================================================
   Tool mockups: one per tool id in content.js.
   html     the mockup markup. Its CSS default is the FINISHED state, which is
            what the editor shows while text is edited.
   animate  adds scroll-scrubbed tweens to a timeline (fromTo only, so
            reverting returns to the finished state).
   All names and companies are made up; every mockup carries an "Example" tag.
   ===================================================================== */
(function () {
  'use strict';

  var TAG = '<span class="mk-tag">Example</span>';
  var GAUGE_C = 2 * Math.PI * 42;
  var q = function (r, s) { return r.querySelector(s); };
  var qa = function (r, s) { return r.querySelectorAll(s); };
  var PICK_FROM = { backgroundColor: '#ffffff', color: '#000000', borderColor: '#e6e6e6' };
  var PICK_TO = { backgroundColor: '#bc0808', color: '#ffffff', borderColor: '#bc0808' };  /* wing mid-tone */
  function bars(n, widths) {
    var out = '';
    for (var i = 0; i < n; i++) out += '<i style="width:' + widths[i % widths.length] + '%"></i>';
    return out;
  }

  window.EDUSPACE_MOCKUPS = {

    /* 01 — quiz, resume upload, call booking */
    assessment: {
      html:
        '<div class="mk mk-assess">' + TAG +
          '<div class="mk-progress-row"><span>Question <b class="q-num">18</b> of 18</span><span class="mk-progress"><i></i></span></div>' +
          '<p class="mk-q">How many jobs do you apply to each week?</p>' +
          '<div class="opts"><span>0–5</span><span class="pick">6–15</span><span>16–30</span><span>30+</span></div>' +
          '<div class="mk-split">' +
            '<div class="file"><span class="file-ic">PDF</span><div><b>resume.pdf</b><small>Uploaded</small></div></div>' +
            '<div class="cal"><div class="cal-h">Book your call</div><div class="slots"><span>Mon 9:30</span><span class="pick">Tue 10:30</span><span>Wed 16:00</span></div></div>' +
          '</div>' +
          '<div class="mk-done"><span class="tick">✓</span> Call booked. Our team reviews your answers first.</div>' +
        '</div>',
      animate: function (tl, r) {
        var num = q(r, '.q-num'), o = { v: 8 };
        tl.fromTo(q(r, '.mk-progress i'), { scaleX: 0.44 }, { scaleX: 1, duration: 1.2 }, 0)
          .fromTo(o, { v: 8 }, { v: 18, duration: 1.2, onUpdate: function () { num.textContent = Math.round(o.v); } }, 0)
          .fromTo(qa(r, '.opts span'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.4 }, 0)
          .fromTo(q(r, '.opts .pick'), PICK_FROM, Object.assign({ duration: 0.3 }, PICK_TO), 0.55)
          .fromTo(q(r, '.file'), { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5 }, 0.8)
          .fromTo(q(r, '.cal'), { x: 24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5 }, 0.95)
          .fromTo(q(r, '.slots .pick'), PICK_FROM, Object.assign({ duration: 0.3 }, PICK_TO), 1.35)
          .fromTo(q(r, '.mk-done'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, 1.6);
      }
    },

    /* 02 — messy resume straightens, gaps found vs the job, a line is rewritten, downloads */
    'resume-builder': {
      html:
        '<div class="mk mk-resume">' + TAG +
          '<div class="mk-split mk-split-wide">' +
            '<div class="doc">' +
              '<div class="doc-name"><b>Aarav Shah</b><small>Analyst</small></div>' +
              '<div class="sec"><b>Experience</b>' +
                '<p class="rw"><span class="old">Did weekly reports for the team</span><span class="new">Built weekly KPI reports used by 4 teams</span></p>' +
                '<i style="width:88%"></i><i style="width:70%"></i></div>' +
              '<div class="sec"><b>Skills</b><div class="skills"><span>Excel</span><span>Python</span><span class="add">SQL</span><span class="add">A/B testing</span></div></div>' +
            '</div>' +
            '<div class="jd"><div class="jd-h">Job description</div><div class="jd-role">Product Analyst</div>' +
              '<ul><li>SQL</li><li>A/B testing</li><li>Dashboards</li></ul>' +
              '<div class="gap">2 gaps found</div></div>' +
          '</div>' +
          '<div class="dl"><span>⬇ PDF</span><span>⬇ DOCX</span></div>' +
        '</div>',
      animate: function (tl, r) {
        var messy = qa(r, '.doc-name, .doc .sec');
        var rot = [-7, 5, -4], dx = [-14, 12, -8];
        tl.fromTo(messy, { rotation: function (i) { return rot[i % 3]; }, x: function (i) { return dx[i % 3]; } },
                         { rotation: 0, x: 0, duration: 1, ease: 'power2.inOut' }, 0)
          .fromTo(q(r, '.jd'), { x: 30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6 }, 0.1)
          .fromTo(q(r, '.gap'), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2)' }, 0.75)
          .fromTo(qa(r, '.skills .add'), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.15, duration: 0.4, ease: 'back.out(2)' }, 1.0)
          .fromTo(q(r, '.rw .old'), { opacity: 1 }, { opacity: 0, duration: 0.25 }, 1.2)
          .fromTo(q(r, '.rw .new'), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35 }, 1.3)
          .fromTo(qa(r, '.dl span'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.35 }, 1.6);
      }
    },

    /* 03 — scan line, score gauge, category bars, a suggestion */
    'ats-checker': {
      html:
        '<div class="mk mk-ats">' + TAG +
          '<div class="mk-split mk-split-ats">' +
            '<div class="ats-doc"><b class="ats-doc-h"></b>' + bars(9, [90, 76, 84, 60, 92, 70, 80, 66, 88]) + '<span class="scan"></span></div>' +
            '<div class="ats-res">' +
              '<div class="gauge"><svg viewBox="0 0 100 100"><circle class="g-track" cx="50" cy="50" r="42"/><circle class="g-arc" cx="50" cy="50" r="42"/></svg>' +
                '<span class="g-num"><b>86</b><small>/100</small></span></div>' +
              '<ul class="cats">' +
                '<li><span>Tailoring</span><span class="bar"><i style="width:82%"></i></span><em>82</em></li>' +
                '<li><span>Content checks</span><span class="bar"><i style="width:88%"></i></span><em>88</em></li>' +
                '<li><span>Sections</span><span class="bar"><i style="width:90%"></i></span><em>90</em></li>' +
                '<li><span>ATS essentials</span><span class="bar"><i style="width:84%"></i></span><em>84</em></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
          '<div class="tip"><b>Suggestion</b> Add “SQL” to your skills, it appears 4 times in the job description.</div>' +
        '</div>',
      animate: function (tl, r) {
        var doc = q(r, '.ats-doc'), num = q(r, '.g-num b'), o = { v: 0 };
        tl.fromTo(q(r, '.scan'), { y: 0, opacity: 1 }, { y: function () { return doc.clientHeight - 6; }, duration: 1, ease: 'power1.inOut' }, 0)
          .to(q(r, '.scan'), { opacity: 0, duration: 0.2 }, 1)
          .fromTo(q(r, '.g-arc'), { strokeDashoffset: GAUGE_C }, { strokeDashoffset: GAUGE_C * 0.14, duration: 1 }, 0.3)
          .fromTo(o, { v: 0 }, { v: 86, duration: 1, onUpdate: function () { num.textContent = Math.round(o.v); } }, 0.3)
          .fromTo(qa(r, '.cats .bar i'), { scaleX: 0 }, { scaleX: 1, stagger: 0.12, duration: 0.5 }, 0.5)
          .fromTo(q(r, '.tip'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, 1.3);
      }
    },

    /* 04 — inputs drop into a letter that writes itself */
    'cover-letter': {
      html:
        '<div class="mk mk-cover">' + TAG +
          '<div class="inputs"><span><small>To</small>Ms. Rao, Hiring Manager</span><span><small>Role</small>Product Analyst</span><span><small>Company</small>Northwind</span></div>' +
          '<div class="letter">' +
            '<div class="letter-to">Dear Ms. Rao,</div>' +
            '<div class="para">' + bars(3, [96, 90, 64]) + '</div>' +
            '<div class="para">' + bars(3, [92, 97, 72]) + '</div>' +
            '<div class="para">' + bars(2, [88, 46]) + '</div>' +
            '<div class="sign">Best regards,<br><b>Aarav Shah</b></div>' +
          '</div>' +
          '<div class="dl"><span>⬇ DOCX</span></div>' +
        '</div>',
      animate: function (tl, r) {
        tl.fromTo(qa(r, '.inputs span'), { y: -16, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 0.4 }, 0)
          .fromTo(q(r, '.letter'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, 0.3)
          .fromTo(q(r, '.letter-to'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.4 }, 0.6)
          .fromTo(qa(r, '.para i'), { scaleX: 0 }, { scaleX: 1, stagger: 0.07, duration: 0.3 }, 0.8)
          .fromTo(q(r, '.sign'), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 1.5)
          .fromTo(q(r, '.dl span'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35 }, 1.7);
      }
    },

    /* 05 — subject types, tone switches and the opening line rewrites, send */
    'cold-email': {
      html:
        '<div class="mk mk-email">' + TAG +
          '<div class="em-row"><span class="lbl">To</span>Priya Menon, Hiring Lead at Acme</div>' +
          '<div class="em-row"><span class="lbl">Purpose</span><span class="pill">Referral</span></div>' +
          '<div class="em-row em-tones"><span class="lbl">Tone</span>' +
            '<span class="tones"><span class="tone-ind"></span><span data-t>Professional</span><span data-t>Founder</span><span data-t class="is-on">Networking</span></span></div>' +
          '<div class="em-subject"><span class="lbl">Subject</span><span class="typed">Your talk on analytics hiring</span></div>' +
          '<div class="em-body">' +
            '<p class="v v0">Dear Ms. Menon, I am writing to ask about the analyst role.</p>' +
            '<p class="v v1">Hi Priya, quick one: I would love your take on the analyst role.</p>' +
            '<p class="v v2 is-on">Hi Priya, I loved your talk on analytics hiring and had one quick question.</p>' +
            bars(2, [94, 62]) +
          '</div>' +
          '<div class="em-foot"><span class="send">Send <svg viewBox="0 0 200 200" class="send-plane"><polygon points="12,96 188,40 84,116"/><polygon points="84,116 188,40 118,176"/></svg></span></div>' +
        '</div>',
      animate: function (tl, r) {
        var pills = qa(r, '.tones [data-t]'), ind = q(r, '.tone-ind'), v = qa(r, '.em-body .v');
        var x = function (i) { return function () { return pills[i].offsetLeft; }; };
        var w = function (i) { return function () { return pills[i].offsetWidth; }; };
        tl.fromTo(q(r, '.typed'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'steps(14)' }, 0)
          .fromTo(ind, { x: x(0), width: w(0) }, { x: x(1), width: w(1), duration: 0.4 }, 0.5)
          .fromTo(v[0], { opacity: 1 }, { opacity: 0, duration: 0.15 }, 0.6)
          .fromTo(v[1], { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.7)
          .to(ind, { x: x(2), width: w(2), duration: 0.4 }, 1.0)
          .to(v[1], { opacity: 0, duration: 0.15 }, 1.1)
          .fromTo(v[2], { opacity: 0 }, { opacity: 1, duration: 0.15 }, 1.2)
          .fromTo(q(r, '.send-plane'), { x: 0, y: 0, opacity: 1 }, { x: 70, y: -40, opacity: 0, duration: 0.45, ease: 'power2.in' }, 1.6);
      }
    },

    /* 06 — three decks fan out, the 30/60 plan draws itself */
    presentations: {
      html:
        '<div class="mk mk-deck">' + TAG +
          '<div class="fan">' +
            '<div class="slide s1"><span class="slide-tag">Portfolio</span><b>Aarav Shah</b><small>Analyst portfolio</small>' + bars(3, [80, 64, 72]) + '</div>' +
            '<div class="slide s3"><span class="slide-tag">Role alignment</span>' +
              '<div class="fit"><span>SQL</span><i style="width:90%"></i><span>Dashboards</span><i style="width:75%"></i><span>Stakeholders</span><i style="width:82%"></i></div></div>' +
            '<div class="slide s2"><span class="slide-tag">Strategic impact</span><b>My first 60 days</b>' +
              '<div class="plan"><span class="plan-line"></span><em class="m m0"><i></i>Day 1</em><em class="m m1"><i></i>Day 30</em><em class="m m2"><i></i>Day 60</em></div></div>' +
          '</div>' +
          '<div class="dl"><span>⬇ PPTX</span></div>' +
        '</div>',
      animate: function (tl, r) {
        tl.fromTo(q(r, '.s1'), { xPercent: 0, rotation: 0 }, { xPercent: -36, rotation: -7, duration: 0.8 }, 0)
          .fromTo(q(r, '.s3'), { xPercent: 0, rotation: 0 }, { xPercent: 36, rotation: 7, duration: 0.8 }, 0)
          .fromTo(q(r, '.s2'), { y: 24, scale: 0.92 }, { y: 0, scale: 1, duration: 0.8 }, 0)
          .fromTo(q(r, '.plan-line'), { scaleX: 0 }, { scaleX: 1, duration: 0.7 }, 0.8)
          .fromTo(qa(r, '.plan .m'), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.2, duration: 0.3, ease: 'back.out(3)' }, 0.85)
          .fromTo(qa(r, '.fit i'), { scaleX: 0 }, { scaleX: 1, stagger: 0.1, duration: 0.4 }, 0.6)
          .fromTo(q(r, '.dl span'), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35 }, 1.5);
      }
    },

    /* 07 — a week of posts fills in, each approved (coming soon) */
    'linkedin-auto-post': {
      html:
        '<div class="mk mk-li">' + TAG +
          '<div class="li-head"><b>Your week on LinkedIn</b><span class="soon">Coming soon</span></div>' +
          '<div class="week">' +
            ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (d) {
              return '<div class="day"><small>' + d + '</small><span class="img"></span><i></i><i></i><span class="ok">✓</span></div>';
            }).join('') +
          '</div>' +
          '<div class="li-foot"><span class="chip">✓ Approved by you</span><span class="chip">Scheduled 9:00</span></div>' +
        '</div>',
      animate: function (tl, r) {
        tl.fromTo(qa(r, '.day'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.3 }, 0)
          .fromTo(qa(r, '.day .img'), { scaleY: 0 }, { scaleY: 1, stagger: 0.1, duration: 0.35 }, 0.3)
          .fromTo(qa(r, '.day i'), { scaleX: 0 }, { scaleX: 1, stagger: 0.05, duration: 0.3 }, 0.45)
          .fromTo(qa(r, '.day .ok'), { scale: 0 }, { scale: 1, stagger: 0.1, duration: 0.25, ease: 'back.out(3)' }, 1.0)
          .fromTo(qa(r, '.li-foot .chip'), { y: 10, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 0.3 }, 1.6);
      }
    },

    /* 08 — a portfolio page builds itself: header, then project cards (coming soon) */
    'portfolio-builder': {
      html:
        '<div class="mk mk-pf">' + TAG +
          '<div class="li-head"><b>Your portfolio</b><span class="soon">Coming soon</span></div>' +
          '<div class="pf-frame">' +
            '<div class="pf-bar"><span></span><span></span><span></span><em>aarav-shah.portfolio</em></div>' +
            '<div class="pf-hero"><span class="pf-av">AS</span><div><b>Aarav Shah</b><small>Product Analyst</small></div></div>' +
            '<div class="pf-grid">' +
              ['Sales dashboard', 'Churn model', 'A/B test study'].map(function (t) {
                return '<div class="pf-card"><span class="pf-img"></span><b>' + t + '</b><i style="width:80%"></i></div>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="li-foot"><span class="chip">Share your link</span></div>' +
        '</div>',
      animate: function (tl, r) {
        tl.fromTo(q(r, '.pf-frame'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, 0)
          .fromTo(q(r, '.pf-av'), { scale: 0 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }, 0.35)
          .fromTo(q(r, '.pf-hero div'), { x: -16, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4 }, 0.45)
          .fromTo(qa(r, '.pf-card'), { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15, duration: 0.4 }, 0.7)
          .fromTo(qa(r, '.pf-img'), { scaleY: 0 }, { scaleY: 1, stagger: 0.15, duration: 0.4 }, 0.8)
          .fromTo(q(r, '.li-foot .chip'), { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 }, 1.5);
      }
    },

    /* 09 — profile strength fills up, each section gets a verdict (coming soon) */
    'linkedin-audit': {
      html:
        '<div class="mk mk-audit">' + TAG +
          '<div class="li-head"><b>LinkedIn profile audit</b><span class="soon">Coming soon</span></div>' +
          '<div class="au-strength"><span>Profile strength</span><span class="mk-progress"><i></i></span><b>72%</b></div>' +
          '<ul class="au-list">' +
            '<li><span>Headline</span><em class="fix">Fix first</em></li>' +
            '<li><span>About</span><em class="fix">Add detail</em></li>' +
            '<li><span>Experience</span><em class="ok">Good</em></li>' +
            '<li><span>Skills</span><em class="ok">Good</em></li>' +
          '</ul>' +
          '<div class="tip"><b>Suggestion</b> Say what you do and for whom: “Product Analyst | SQL, dashboards, A/B testing”.</div>' +
        '</div>',
      animate: function (tl, r) {
        var num = q(r, '.au-strength b'), o = { v: 0 };
        tl.fromTo(q(r, '.au-strength .mk-progress i'), { scaleX: 0 }, { scaleX: 0.72, duration: 1 }, 0)
          .fromTo(o, { v: 0 }, { v: 72, duration: 1, onUpdate: function () { num.textContent = Math.round(o.v) + '%'; } }, 0)
          .fromTo(qa(r, '.au-list li'), { x: -16, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.12, duration: 0.35 }, 0.3)
          .fromTo(qa(r, '.au-list em'), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.12, duration: 0.3, ease: 'back.out(3)' }, 0.7)
          .fromTo(q(r, '.tip'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, 1.4);
      }
    },

    /* 10 — matching jobs line up and get applied to one by one (coming soon) */
    'auto-apply': {
      html:
        '<div class="mk mk-apply">' + TAG +
          '<div class="li-head"><b>Your applications</b><span class="soon">Coming soon</span></div>' +
          '<ul class="ap-list">' +
            [['Product Analyst', 'Northwind', 94], ['Data Analyst', 'Acme', 89], ['Business Analyst', 'Globex', 85], ['Junior Analyst', 'Initech', 81]].map(function (j) {
              return '<li><div><b>' + j[0] + '</b><small>' + j[1] + '</small></div><span class="ap-match">' + j[2] + '% match</span><span class="ap-st">Applied ✓</span></li>';
            }).join('') +
          '</ul>' +
          '<div class="li-foot"><span class="chip">Tailored resume on each</span><span class="chip">You approve the list</span></div>' +
        '</div>',
      animate: function (tl, r) {
        tl.fromTo(qa(r, '.ap-list li'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.35 }, 0)
          .fromTo(qa(r, '.ap-match'), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, stagger: 0.1, duration: 0.3, ease: 'back.out(2)' }, 0.35)
          .fromTo(qa(r, '.ap-st'), PICK_FROM, Object.assign({ stagger: 0.2, duration: 0.3 }, PICK_TO), 0.8)
          .fromTo(qa(r, '.li-foot .chip'), { y: 10, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 0.3 }, 1.6);
      }
    }
  };
})();
