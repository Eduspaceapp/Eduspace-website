// =====================================================================
// Eduspace AI landing page: build.   Run:  npm run build
//
// dist/site/       the production site. Upload the CONTENTS of this folder
//                  to the domain's folder on the server. Nothing else.
//                  - full HTML pre-rendered from js/content.js (no blank page
//                    while scripts load; readable by search engines and
//                    link previews)
//                  - no editor and no debug code
//                  - GSAP, Lenis and both fonts served from our own server
//                  - minified, fingerprinted file names (safe to cache for
//                    a year; every change gets new names)
//                  - resized images, favicon, link-preview image
//                  - robots.txt, sitemap.xml, .htaccess (HTTPS, caching,
//                    security headers incl. Content-Security-Policy)
// dist/preview/    eduspace-landing.html: one self-contained file with the
//                  editor, for the shared Claude preview link. Not for hosting.
//
// Settings: site.config.json (siteUrl = the live address, e.g.
// https://careers.eduspace.app). SITE_URL=... overrides it for one build.
// The build stops with a list of problems if the content is not ready for
// the public (placeholder reviews, broken link targets, missing fields).
// =====================================================================
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const src = (...a) => path.join(ROOT, ...a);
const read = (f) => fs.readFileSync(src(f), 'utf8');
const DIST = src('dist');
const SITE = path.join(DIST, 'site');
const PREVIEW = path.join(DIST, 'preview');
const warnings = [];

function write(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
}
const hashOf = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 10);
/* write a fingerprinted file: 'assets/app.js' -> 'assets/app.<hash>.js'; returns that path */
function emit(name, data) {
  const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
  const ext = path.extname(name);
  const out = name.slice(0, -ext.length) + '.' + hashOf(buf) + ext;
  write(path.join(SITE, out), buf);
  return out;
}
const kb = (n) => (n / 1024).toFixed(1) + ' KB';

/* ---------- settings ---------- */
const config = JSON.parse(read('site.config.json'));
const siteUrl = String(process.env.SITE_URL || config.siteUrl || '').trim().replace(/\/+$/, '');
if (siteUrl && !/^https:\/\/[^/\s]+(\/\S*)?$/.test(siteUrl)) {
  throw new Error('site.config.json: siteUrl must be the full https:// address, e.g. https://careers.eduspace.app (got "' + siteUrl + '")');
}
if (!siteUrl) {
  warnings.push('siteUrl is empty in site.config.json, so the canonical URL, og:url, og:image (link-preview picture) and sitemap.xml are left out. Set it before building for the live domain.');
}

/* ---------- sources: the same files the browser runs ---------- */
const sandbox = vm.createContext({ window: {} });
for (const f of ['js/content.js', 'js/mockups.js', 'js/shared.js', 'js/render.js']) {
  vm.runInContext(read(f), sandbox, { filename: f });
}
const W = sandbox.window;
const C = JSON.parse(JSON.stringify(W.EDUSPACE_CONTENT));
const M = W.EDUSPACE_MOCKUPS;
const esc = W.EDUSPACE_SHARED.esc;

/* ---------- content checks: refuse to build a page that is not ready for the public ---------- */
function checkContent() {
  const errors = [];
  const https = (u) => /^https:\/\/\S+$/.test(String(u || ''));
  const ids = new Set();
  for (const k of ['getStarted', 'logIn']) if (!https(C.links[k])) errors.push(`links.${k} must be an https:// URL`);
  C.tools.forEach((t, i) => {
    const at = `tools[${i}] (${t.short || t.id})`;
    for (const f of ['id', 'number', 'short', 'stage', 'name', 'summary']) if (!t[f]) errors.push(`${at}: "${f}" is empty`);
    if (ids.has(t.id)) errors.push(`${at}: id "${t.id}" is used twice`);
    ids.add(t.id);
    if (!Array.isArray(t.points) || !t.points.length) errors.push(`${at}: needs at least one point`);
    if (t.comingSoon && t.cta) errors.push(`${at}: a "Coming soon" tool has no button, so set cta: null`);
    if (!t.comingSoon && !t.cta) errors.push(`${at}: needs a button text (cta) or comingSoon: true`);
    if (t.cta && t.href && !https(t.href)) errors.push(`${at}: href must be an https:// URL`);
    if (!M[t.id]) warnings.push(`${at}: no mockup in js/mockups.js, so its panel is empty`);
  });
  C.footer.links.forEach((l, i) => { if (!https(l.href)) errors.push(`footer.links[${i}] (${l.label}): href must be an https:// URL`); });
  const items = (C.reviews && C.reviews.items) || [];
  const sections = new Set(['top', 'tools', 'how', 'cta', 'manifesto'].concat(items.length ? ['reviews'] : []));
  C.nav.forEach((n) => {
    const m = /^#(.+)$/.exec(n.href);
    if (m && !sections.has(m[1])) errors.push(`nav "${n.label}" points to #${m[1]}, which is not on the page${m[1] === 'reviews' ? ' (there are no reviews)' : ''}`);
  });
  const placeholder = /paste a real|insert verified|student name|course or role|course \/ role/i;
  items.forEach((r, i) => {
    for (const f of ['quote', 'name', 'role', 'tool']) {
      if (!r[f]) errors.push(`reviews.items[${i}]: "${f}" is empty`);
      else if (placeholder.test(r[f])) errors.push(`reviews.items[${i}]: "${f}" is still placeholder text ("${r[f]}")`);
    }
  });
  if (errors.length) {
    throw new Error('The content is not ready for the live site. Fix these in js/content.js:\n  - ' + errors.join('\n  - '));
  }
}
checkContent();

/* ---------- clean ---------- */
fs.rmSync(DIST, { recursive: true, force: true });

/* ---------- fonts: self-hosted Inter Tight + Caveat, Latin and Latin Extended only ---------- */
function fonts() {
  const faces = [], preload = [];
  const want = [['inter-tight', [500, 600, 700, 800]], ['caveat', [700]]];
  const PRELOAD = ['inter-tight-latin-800-normal', 'inter-tight-latin-500-normal'];   // headlines + body text
  for (const [pkg, weights] of want) {
    for (const w of weights) {
      const css = read(`node_modules/@fontsource/${pkg}/${w}.css`);
      for (const [, label, body] of css.matchAll(/\/\* ([\w-]+) \*\/\s*@font-face\s*\{([^}]*)\}/g)) {
        if (!/-latin(-ext)?-\d+-normal$/.test(label)) continue;
        const file = /url\(\.\/files\/([^)]+\.woff2)\)/.exec(body)[1];
        const out = emit('assets/fonts/' + file, fs.readFileSync(src(`node_modules/@fontsource/${pkg}/files/${file}`)));
        faces.push('@font-face{' + body.replace(/src:[^;]+;/, `src:url(${path.posix.relative('assets', out)}) format('woff2');`) + '}');
        if (PRELOAD.includes(label)) preload.push(out);
      }
    }
  }
  if (preload.length !== PRELOAD.length) throw new Error('font files to preload were not found in node_modules/@fontsource');
  return { css: faces.join('\n'), preload };
}

/* ---------- images ---------- */
async function images() {
  const mascot = fs.readFileSync(src('assets/eduspace-mascot.png'));
  const webp = (w) => sharp(mascot).resize(w, w).webp({ quality: 86 }).toBuffer();
  const png = (w) => sharp(mascot).resize(w, w).flatten({ background: '#ffffff' }).png({ compressionLevel: 9 }).toBuffer();
  return {
    small: emit('assets/mascot-96.webp', await webp(96)),     // nav, footer, resume sheet (shown at up to 44px)
    large: emit('assets/mascot-256.webp', await webp(256)),   // final call to action (128px)
    favicon: emit('assets/favicon-32.png', await png(32)),
    appleIcon: emit('assets/apple-touch-icon.png', await png(180)),
    og: emit('assets/og-image.jpg', await sharp(fs.readFileSync(src('assets/og-image.png'))).jpeg({ quality: 86, mozjpeg: true }).toBuffer()),
    previewIcon: 'data:image/png;base64,' + (await png(32)).toString('base64'),
    previewMascot: 'data:image/webp;base64,' + (await webp(256)).toString('base64')
  };
}

/* ---------- scripts and styles ---------- */
async function minify(code, loader, extra) {
  return (await esbuild.transform(code, Object.assign({ loader, minify: true, legalComments: 'none',
    target: loader === 'css' ? ['chrome109', 'edge109', 'firefox115', 'safari15.4'] : 'es2018' }, extra))).code;
}
const VENDOR = ['node_modules/gsap/dist/gsap.min.js', 'node_modules/gsap/dist/ScrollTrigger.min.js',
  'node_modules/gsap/dist/MotionPathPlugin.min.js', 'node_modules/lenis/dist/lenis.min.js'];
const vendorJS = () => VENDOR.map((f) => read(f).replace(/\/\/# sourceMappingURL=\S+\s*$/m, '')).join('\n;\n');

function assertInlineSafe(name, code) {
  if (/<\/script|<!--/i.test(code)) throw new Error(name + ' contains "</script" or "<!--" and cannot be inlined');
}

const HTACCESS = (cspScriptHash) => `# Generated by tools/build.mjs. Do not edit on the server: change the build and re-upload.
Options -Indexes
AddDefaultCharset utf-8
AddType font/woff2 .woff2
AddType image/webp .webp

# Always HTTPS, and one address only (www. is redirected to the address without it)
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteCond %{HTTPS} !=on [OR]
  RewriteCond %{HTTP_HOST} ^www\\. [NC]
  RewriteCond %{HTTP_HOST} ^(?:www\\.)?(.+)$ [NC]
  RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
</IfModule>

<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  # Everything the page loads comes from this server. Adding analytics or any other
  # outside script later means adding its domain here (in tools/build.mjs).
  Header always set Content-Security-Policy "default-src 'self'; script-src 'self' '${cspScriptHash}'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'"

  # Fingerprinted files (name.<hash>.ext) never change: browsers may keep them for a year
  <FilesMatch "\\.[0-9a-f]{10}\\.(css|js|woff2|webp|png|jpg)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  # The page itself is always re-checked, so visitors get a new version straight away
  <FilesMatch "\\.html$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>
`;

/* =====================================================================
   BUILD
   ===================================================================== */
const started = Date.now();
const font = fonts();
const img = await images();
const intro = await minify(read('js/intro.js'), 'js');
assertInlineSafe('js/intro.js', intro);

/* ---------- production: dist/site ---------- */
const cssFile = emit('assets/styles.css', await minify(font.css + '\n' + read('css/styles.css'), 'css'));
const vendorFile = emit('assets/vendor.js', vendorJS());
const appFile = emit('assets/app.js', await minify(['js/shared.js', 'js/mockups.js', 'js/main.js'].map(read).join('\n;\n'), 'js',
  { define: { 'window.EDUSPACE_DEV': 'false' } }));

const abs = (rel) => siteUrl + '/' + rel;
const head = [
  '<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  `<title>${esc(config.title)}</title>`,
  `<meta name="description" content="${esc(config.description)}">`,
  siteUrl && `<link rel="canonical" href="${esc(siteUrl + '/')}">`,
  '<meta property="og:type" content="website">',
  `<meta property="og:site_name" content="${esc(config.title)}">`,
  `<meta property="og:title" content="${esc(config.title)}">`,
  `<meta property="og:description" content="${esc(config.description)}">`,
  siteUrl && `<meta property="og:url" content="${esc(siteUrl + '/')}">`,
  siteUrl && `<meta property="og:image" content="${esc(abs(img.og))}">`,
  siteUrl && '<meta property="og:image:width" content="1200">',
  siteUrl && '<meta property="og:image:height" content="630">',
  siteUrl && `<meta property="og:image:alt" content="${esc(config.ogImageAlt)}">`,
  `<meta name="twitter:card" content="${siteUrl ? 'summary_large_image' : 'summary'}">`,
  `<meta name="theme-color" content="${esc(config.themeColor)}">`,
  `<link rel="icon" type="image/png" sizes="32x32" href="${img.favicon}">`,
  `<link rel="apple-touch-icon" href="${img.appleIcon}">`,
  ...font.preload.map((f) => `<link rel="preload" href="${f}" as="font" type="font/woff2" crossorigin>`),
  `<link rel="stylesheet" href="${cssFile}">`,
  `<script>${intro}</script>`,
  `<script defer src="${vendorFile}"></script>`,
  `<script defer src="${appFile}"></script>`
].filter(Boolean).join('\n');

const body = W.EDUSPACE_RENDER.page(C, M, { images: { small: img.small, large: img.large } });
write(path.join(SITE, 'index.html'), `<!DOCTYPE html>\n<html lang="en">\n<head>\n${head}\n</head>\n<body>\n<div id="app">${body}</div>\n</body>\n</html>\n`);

write(path.join(SITE, 'robots.txt'), 'User-agent: *\nAllow: /\n' + (siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : ''));
if (siteUrl) {
  write(path.join(SITE, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    `  <url><loc>${esc(siteUrl + '/')}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>\n`);
}
const introHash = "sha256-" + createHash('sha256').update(intro).digest('base64');
write(path.join(SITE, '.htaccess'), HTACCESS(introHash));

/* ---------- preview: dist/preview/eduspace-landing.html (editor included, everything inline) ---------- */
const previewContent = JSON.parse(JSON.stringify(C));
previewContent.brand.mascot = img.previewMascot;
const inline = [['s-mock', 'js/mockups.js'], ['s-shared', 'js/shared.js'], ['s-render', 'js/render.js'], ['s-editor', 'js/editor.js']]
  .map(([id, f]) => { const code = read(f); assertInlineSafe(f, code); return `<script id="${id}">${code}</script>`; });
const mainCode = read('js/main.js');
assertInlineSafe('js/main.js', mainCode);
const css = read('css/styles.css');
if (/<\/style/i.test(css)) throw new Error('css/styles.css contains "</style"');
const cdn = ['gsap@3.13.0/dist/gsap.min.js', 'gsap@3.13.0/dist/ScrollTrigger.min.js', 'gsap@3.13.0/dist/MotionPathPlugin.min.js', 'lenis@1.3.11/dist/lenis.min.js']
  .map((f) => `<script src="https://cdn.jsdelivr.net/npm/${f}"></script>`);
const previewHead = [
  '<meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  `<title>${esc(config.title)} (preview)</title>`,
  '<meta name="robots" content="noindex">',
  `<meta name="theme-color" content="${esc(config.themeColor)}">`,
  `<link rel="icon" href="${img.previewIcon}">`,
  '<link rel="preconnect" href="https://fonts.googleapis.com">',
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>',
  '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Inter+Tight:wght@500;600;700;800&display=swap">',
  `<style id="s-css">${css}</style>`,
  `<script>${intro}</script>`
].join('\n');
const json = JSON.stringify(previewContent).replace(/</g, '\\u003c');
write(path.join(PREVIEW, 'eduspace-landing.html'), `<!DOCTYPE html>\n<html lang="en">\n<head>\n${previewHead}\n</head>\n<body>\n<div id="app"></div>\n` +
  `<script id="eduspace-content" type="application/json">${json}</script>\n${inline.join('\n')}\n${cdn.join('\n')}\n<script id="s-main">${mainCode}</script>\n</body>\n</html>\n`);

/* ---------- report ---------- */
function list(dir, base = dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const full = path.join(dir, d.name);
    return d.isDirectory() ? list(full, base) : [[path.relative(base, full).split(path.sep).join('/'), fs.statSync(full).size]];
  });
}
const files = list(SITE);
console.log('\ndist/site/ (upload the contents of this folder)');
for (const [f, size] of files) console.log('  ' + f.padEnd(62) + kb(size).padStart(10));
console.log('  ' + `${files.length} files`.padEnd(62) + kb(files.reduce((a, [, s]) => a + s, 0)).padStart(10));
console.log('\ndist/preview/eduspace-landing.html (shared preview link, not for hosting)  ' + kb(fs.statSync(path.join(PREVIEW, 'eduspace-landing.html')).size));
for (const w of warnings) console.warn('\nWARNING: ' + w);
console.log(`\nBuilt in ${((Date.now() - started) / 1000).toFixed(1)}s` + (siteUrl ? ` for ${siteUrl}` : ''));
