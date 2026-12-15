/* =====================================================================
   Preview + editor (NOT part of the production build).
   Used by index.html (open it locally) and by the single-file preview
   (dist/preview/eduspace-landing.html, the shared Claude link):

   1. renders the page into #app from the content (content.js, or the JSON
      block inside the single-file preview), before main.js adds motion
   2. edit mode: "Edit text" makes every text editable in place.
      - Save for everyone: republishes the single-file preview when it is
        hosted as a Claude artifact (needs edit access to the link)
      - Copy content.js: gives the file back for the repo
      Shown with ?edit in the URL, or automatically on the Claude link.
   ===================================================================== */
(function () {
  'use strict';

  var R = window.EDUSPACE_RENDER;
  var M = window.EDUSPACE_MOCKUPS || {};
  var esc = window.EDUSPACE_SHARED.esc;
  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ---------- content: the page's own JSON block if present, else content.js ---------- */
  function loadContent() {
    var el = document.getElementById('eduspace-content');
    if (el) { try { return JSON.parse(el.textContent); } catch (e) { /* fall through */ } }
    return JSON.parse(JSON.stringify(window.EDUSPACE_CONTENT));
  }
  var C = loadContent();
  var savedJSON = JSON.stringify(C);
  var editing = false;
  var HEAD = document.head.innerHTML;   // captured before anything changes it, for republishing
  var CAN_EDIT = /[?&]edit(=|&|$)/.test(location.search) || !!(window.claude && typeof window.claude.use === 'function');

  var shared = null;   // the artifact capability, when this page is hosted as a Claude artifact
  try {
    if (window.claude && typeof window.claude.use === 'function') {
      window.claude.use('artifact').then(function (a) { shared = a; }, function () { shared = null; });
    }
  } catch (e) { /* not hosted */ }

  function setP(o, p, v) {
    var ks = p.split('.'), last = ks.pop();
    var t = ks.reduce(function (a, k) { return a[k]; }, o);
    if (t) t[last] = v;
  }

  /* ---------- render ---------- */
  function renderAll() {
    $('#app').innerHTML = R.page(C, M, { editable: CAN_EDIT, editing: editing });
    renderEditBar();
    if (editing) makeEditable();
  }
  /* re-render with motion stopped and restarted around it (main.js) */
  function rerender(hold) {
    if (window.EDUSPACE_APP) window.EDUSPACE_APP.refresh({ hold: hold, mutate: renderAll });
    else renderAll();
  }

  renderAll();

  /* ---------- edit bar ---------- */
  function linkFields() {
    var f = [['links.signup', 'Sign up (Get started buttons)'], ['links.login', 'Log in (nav, footer)'],
      ['links.assessment', 'Career assessment (hero button, tool 01)'],
      ['links.booking', 'Booking calendar (HubSpot)'], ['links.mainSite', 'Eduspace main site']];
    C.tools.forEach(function (t, i) { if (t.cta && !t.link) f.push(['tools.' + i + '.href', 'Tool button: ' + t.short]); });
    C.footer.links.forEach(function (l, i) { if (l.href) f.push(['footer.links.' + i + '.href', 'Footer link: ' + l.label]); });
    return f;
  }
  function renderEditBar() {
    var bar = $('#edit-bar');
    if (!bar) return;
    bar.hidden = !editing;
    if (!editing) { bar.innerHTML = ''; return; }
    bar.innerHTML =
      '<p><b>Editing.</b> Click any outlined text and type. Words in [[ ]] show in red.</p>' +
      '<button type="button" class="eb" data-act="links" aria-expanded="false">Links</button>' +
      '<button type="button" class="eb" data-act="copy">Copy content.js</button>' +
      '<button type="button" class="eb" data-act="discard">Discard changes</button>' +
      '<button type="button" class="eb eb-save" data-act="save">Save for everyone</button>' +
      '<div class="links-panel" hidden>' + linkFields().map(function (f) {
        return '<label>' + esc(f[1]) + '<input type="url" data-link="' + esc(f[0]) + '" value="' + esc(R.getP(C, f[0])) + '"></label>';
      }).join('') + '</div>' +
      '<p class="edit-msg" role="status"></p>';
  }
  function makeEditable() {
    $$('main [data-k], footer [data-k], #nav [data-k]').forEach(function (el) {
      try { el.contentEditable = 'plaintext-only'; } catch (e) { el.contentEditable = 'true'; }
      if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
      el.spellcheck = true;
    });
  }
  function msg(text) { var m = $('.edit-msg'); if (m) m.textContent = text; }
  function dirty() { return JSON.stringify(C) !== savedJSON; }

  function setEditing(on) {
    if (on === editing) return;
    editing = on;
    root.classList.toggle('editing', on);
    rerender(on);
    if (!on && dirty()) {
      // remind once, outside edit mode, that the changes are only on this screen
      var note = document.createElement('div');
      note.className = 'edit-bar'; note.setAttribute('role', 'status');
      note.innerHTML = '<p>You have unsaved text changes. Press <b>Edit text</b> and then <b>Save for everyone</b> or <b>Copy content.js</b> to keep them.</p>';
      document.body.appendChild(note);
      setTimeout(function () { note.remove(); }, 6000);
    }
  }

  /* ---------- export: content.js and the single-file page ---------- */
  function contentJS() {
    var out = JSON.parse(JSON.stringify(C));
    if (/^data:/.test(out.brand.mascot)) out.brand.mascot = 'assets/eduspace-mascot.png';
    return '/* Eduspace AI landing page: all page text and links. Exported from the page\'s edit mode. */\n' +
      'window.EDUSPACE_CONTENT = ' + JSON.stringify(out, null, 2) + ';\n';
  }
  /* the single-file preview rebuilt with new content: same head and scripts, new JSON block */
  function buildDocument(content) {
    if (!document.getElementById('eduspace-content')) return null;   // only the single-file preview can republish itself
    var scripts = $$('body script').map(function (s) {
      if (s.id === 'eduspace-content') {
        return '<script id="eduspace-content" type="application/json">' + JSON.stringify(content).replace(/</g, '\\u003c') + '<\/script>';
      }
      if (s.src) return '<script src="' + esc(s.getAttribute('src')) + '"><\/script>';
      return '<script' + (s.id ? ' id="' + esc(s.id) + '"' : '') + '>' + s.textContent + '<\/script>';
    });
    return '<!DOCTYPE html>\n<html lang="en">\n<head>' + HEAD + '</head>\n<body>\n<div id="app"></div>\n' + scripts.join('\n') + '\n</body>\n</html>\n';
  }
  function showCopyBox(text) {
    var old = $('.copy-box'); if (old) old.remove();
    var ta = document.createElement('textarea');
    ta.className = 'copy-box'; ta.readOnly = true; ta.value = text;
    ta.setAttribute('aria-label', 'content.js');
    $('#edit-bar').appendChild(ta);
    ta.focus(); ta.select();
    msg('Your browser blocked copying. The file is selected below: press Ctrl+C (or Cmd+C).');
  }
  function saveShared() {
    var doc = buildDocument(C);
    if (!shared || !doc) {
      msg('Shared saving works on the published page link. Here, use Copy content.js and paste it into js/content.js.');
      return;
    }
    msg('Saving for everyone…');
    shared.publish(doc).then(function () {
      savedJSON = JSON.stringify(C);
      msg('Saved. Everyone with the link now sees this version.');
    }, function (err) {
      var code = String((err && (err.code || err.reason || err.message)) || err || '');
      if (/conflict/i.test(code)) msg('Someone else saved a moment earlier, so the page reloaded with their version. Make your change again and save.');
      else if (/not_granted|not_writer/i.test(code)) msg('You can view this page but not save it. Ask the owner to share it with you as an editor, or use Copy content.js.');
      else msg('Could not save (' + code + '). Use Copy content.js so nothing is lost.');
    });
  }

  /* ---------- events ---------- */
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (!editing || !t || !t.closest) return;
    var ed = t.closest('[data-k]');
    if (ed) {
      var key = ed.getAttribute('data-k'), val = ed.textContent.replace(/\s*\n\s*/g, ' ');
      setP(C, key, /\.rating$/.test(key) ? parseFloat(val) : val);   // ratings stay numbers (the build checks 1 to 5)
      return;
    }
    if (t.hasAttribute && t.hasAttribute('data-link')) setP(C, t.getAttribute('data-link'), t.value.trim());
  });
  document.addEventListener('keydown', function (e) {
    if (editing && e.key === 'Enter' && e.target.closest && e.target.closest('[data-k]')) { e.preventDefault(); e.target.blur(); }
  });
  document.addEventListener('paste', function (e) {
    var ed = editing && e.target.closest && e.target.closest('[data-k]');
    if (!ed || ed.contentEditable === 'plaintext-only') return;
    e.preventDefault();
    var text = (e.clipboardData || window.clipboardData).getData('text/plain').replace(/\s*\n\s*/g, ' ');
    document.execCommand('insertText', false, text);
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : e.target.parentElement;
    if (!t) return;
    if (t.closest('.edit-toggle')) { setEditing(!editing); return; }
    if (!editing) return;
    // links do not navigate while editing, so their words can be clicked and changed
    if (t.closest('a') && !t.closest('.edit-bar')) e.preventDefault();
    var btn = t.closest('[data-act]');
    if (!btn) return;
    var act = btn.getAttribute('data-act'), i = parseInt(btn.getAttribute('data-i'), 10);
    var items = C.reviews.items;
    if (act === 'links') {
      var panel = $('.links-panel'); panel.hidden = !panel.hidden;
      btn.setAttribute('aria-expanded', String(!panel.hidden));
    } else if (act === 'rv-add') {
      items.push({ name: 'Reviewer name', role: 'Short role', rating: 5, quote: 'Paste a real review here.' });
      rerender(true); var last = $$('#ribbon .ribbon-list:not(.ribbon-copy) .rv-q'); if (last.length) last[last.length - 1].focus();
    } else if (act === 'rv-del') {
      items.splice(i, 1); rerender(true);
    } else if (act === 'rv-left' && i > 0) {
      items.splice(i - 1, 0, items.splice(i, 1)[0]); rerender(true);
    } else if (act === 'copy') {
      var text = contentJS();
      var p = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : Promise.reject();
      p.then(function () { msg('Copied. Paste it over js/content.js in the code to keep these changes in the repo.'); }, function () { showCopyBox(text); });
    } else if (act === 'discard') {
      C = JSON.parse(savedJSON);
      rerender(true); msg('Changes discarded.');
    } else if (act === 'save') {
      saveShared();
    }
  });
})();
