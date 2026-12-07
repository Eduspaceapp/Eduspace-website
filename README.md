# Eduspace AI landing page

A static, scroll-animated landing page for Eduspace AI. Plain HTML, CSS and JavaScript:
no server code, no database. One build step turns the source into the files you upload.

## Two ways to open it

| | What | When |
|---|---|---|
| **Preview** | Double-click `index.html` (add `?edit` to the URL to edit text) | While working on text or design. Loads GSAP, Lenis and fonts from CDNs |
| **Production** | `npm run build`, then upload the contents of `dist/site/` | The live site. Everything self-hosted, pre-rendered, minified |

## Requirements

- **Node.js 20.9 or newer** ([nodejs.org](https://nodejs.org), the LTS version), only on the
  computer that builds the site. The server needs nothing: it only serves static files.
- Run `npm install` once in this folder. It installs, at the exact versions in `package.json`:

| Package | Why |
|---|---|
| `gsap` 3.13.0, `lenis` 1.3.11 | Animations. Bundled into the site (GSAP standard licence, Lenis MIT) |
| `@fontsource/inter-tight`, `@fontsource/caveat` 5.3.0 | The two fonts, self-hosted (SIL Open Font Licence) |
| `esbuild` 0.28.2 | Minifies CSS and JavaScript (build only) |
| `sharp` 0.35.5 | Resizes the mascot and favicon, draws the link-preview image (build only) |
| `opentype.js` 1.3.4 | Turns the bundled font files into outlines for the link-preview image, so it is identical on every machine (build only) |

There is no `requirements.txt`: nothing here is Python.

## Build and publish

1. **`site.config.json`** holds only the build settings:

   | Key | What |
   |---|---|
   | `siteUrl` | The live address: **`https://eduspace.careers`** (no `www.`: the `.htaccess` redirects `www.` to it). Used for the canonical URL, the link-preview image and `sitemap.xml`. Building without it works, with a warning, for testing |
   | `title` | The brand part of the page title. The page title is `title: tagline` |
   | `description` | Search and link-preview text. The tagline is put in front of it |

   Everything else, including every link, lives in **`js/content.js`** (see *Edit the words*).
2. `npm run build`. The build **stops with a clear list of problems** if anything is not ready
   for the public (see *Build checks* below).
3. Upload **the contents of `dist/site/`** (including the hidden `.htaccess`) to the domain's
   folder on the server, replacing what is there. Nothing else from this project goes on
   the server. On the Krystal cPanel account that folder is **`/eduspace.careers`** (its own
   folder, not `public_html`, so this `.htaccess` cannot affect the other sites). In File
   Manager, turn on *Settings → Show Hidden Files* to see `.htaccess`. Turn on SSL
   (AutoSSL / Let's Encrypt) for the domain before uploading: the site redirects to https.

What `dist/site/` contains, and why:

- `index.html` with the whole page already in it, so the page shows immediately, works
  without JavaScript, and is readable by Google and link previews. JavaScript only adds motion.
- `assets/`: CSS, JS, fonts and images with a fingerprint in the name (`app.de6778f1e9.js`).
  Every change produces new names, so the server can let browsers cache them for a year
  and visitors still never see an old mix of files.
- No editor and no debug code: those exist only in the preview.
- `.htaccess`: HTTPS only, one address (www. redirects), caching, security headers and a
  Content-Security-Policy that only allows files from this server. **Adding analytics or any
  outside script later means adding its domain to that policy**: `csp()` in `tools/build.mjs`,
  and to the CSP check below it, which refuses anything else.
- **Calendly (booking calendar):** the policy's only outside source is
  `frame-src https://calendly.com`, for the 1:1 booking calendar. It is a plain `<iframe>`
  (no Calendly script on our page) and it loads **only when the visitor presses "See available
  slots"**: before that, nothing is requested from Calendly and it sets no cookies. Calendly's
  own sub-frames (Stripe, reCAPTCHA) are covered by Calendly's policy, not ours, so nothing
  else is needed. Tested in Chrome: no CSP errors before or after loading it. The build
  stops if `frame-src` ever lists anything but a calendly.com host.
- `robots.txt` and `sitemap.xml`.

`dist/preview/eduspace-landing.html` is one self-contained file with the editor, for the
shared Claude preview link. It is not for hosting.

## Edit the words

All text, links and section ids are in **`js/content.js`**, the one source the build, the
templates (`js/render.js`) and the editor all read:

| Key | What |
|---|---|
| `brand.tagline` | The tagline, one entry per hero line (the last line is red): `['Your', 'One-Stop', 'Career Shop']`. Joined, it is the page title, link-preview text, og-image and footer note |
| `links.signup` | Sign-up page: "Get started" buttons, tools without their own link |
| `links.login` | `https://ai.eduspace.app/login`: the nav button, the final section and the footer |
| `links.booking` | The Calendly page for free 1:1 calls (must be `https://calendly.com/...`). The inline calendar and the "new tab" link are both built from it |
| `links.mainSite` | eduspace.app |
| `sections` | Section ids, defined once. Nav items and buttons say `to: 'mentoring'`; tools are reached by their own `id` (e.g. `to: 'assessment'`) |

Buttons and footer items point at a link by key (`link: 'login'`), never by a copied URL.
A tool with `comingSoon: true` shows a "Coming soon" badge and no button. Only describe what
the tools and services really do; the 1:1 section never names an individual expert.

You can also edit on the page itself: open the preview with `?edit` at the end of the URL
(e.g. `index.html?edit`; the shared Claude link shows it automatically), press **Edit text**
in the top bar, click any outlined text and type. Words inside `[[ ]]` show in red. Then:

- **Save for everyone**: on the shared Claude link, saves the new version for everyone
  who opens it (they need edit access to the link).
- **Copy content.js**: copies the whole file with your changes; paste it over
  `js/content.js` to keep them in the repo.
- **Links**: change where the buttons and footer links point.

The editor exists only in the preview. After changing `js/content.js`, run `npm run build`
again and upload the new `dist/site/`.

## Reviews

Only real quotes from real people, used with their written permission (keep it on file).
They are about the 1:1 service, so they carry no tool labels.

**To add a review**, add one entry to `reviews.items` in `js/content.js`, exactly as the person
wrote it:

```js
{ name: 'First Last', role: 'Short role', rating: 5, quote: 'Their words, unchanged.' }
```

`rating` is a number from 1 to 5 (decimals like 4.8 are fine); the card shows the stars and
screen readers hear "Rated 4.8 out of 5". The avatar is the name's first letter. Or use the
editor: **Edit text**, then **+ Add a review**, then **Copy content.js**.

Anonymous visa sponsorship stories go in `reviews.wins.items` as `{ source, quote }`
(e.g. `source: 'Shared on WhatsApp'`), with no names, salaries or offer details.

Phones show the first 4 reviews and a "Show more reviews" button; without JavaScript, and on
larger screens, every review shows. The section is hidden while `reviews.items` is empty;
then also remove the Reviews item from `nav` (the build refuses it).

## Build checks

`npm run build` stops, with a list of what to fix, if:

- an old reviewer's name or the old tagline ("Education Without Boundaries") appears anywhere
  in the content or in what is shipped (`dist/site` and the preview);
- any `href="#..."` on the page (or in the editor's page) has no element with that id, or a
  nav item or button points to a key that is not in `sections` or a tool id;
- `links.signup`, `links.login`, `links.booking` or `links.mainSite` is empty or not https,
  or `links.booking` is not on calendly.com; or a button/footer item names a link key that
  does not exist;
- a review is missing its name, role, rating or quote, a rating is not a number from 1 to 5,
  a visa story is missing its source or quote, or any of them is still placeholder text
  ("Paste a real review here", "Reviewer name", ...);
- the Content-Security-Policy frames anything but Calendly, or allows anything outside
  this server in any other directive;
- a tool is incomplete (no name, no points, a button on a "Coming soon" tool, ...).

## Files

| File | What it holds |
|---|---|
| `js/content.js` | All copy and links. The only file most changes need |
| `site.config.json` | Live address, page title, description |
| `css/styles.css` | All styles. Colour tokens are at the top |
| `js/mockups.js` | The ten tool mockups (keyed by tool id) and their scroll animations |
| `js/render.js` | Page templates: content + mockups → HTML. Used by the build and the editor |
| `js/main.js` | Runtime: adds motion to the HTML (hero fold, plane flight, journey trail, the 1:1 steps line, hover effects), the one in-page scroll helper, the click-to-load booking calendar and "Show more reviews" |
| `js/shared.js` | Helpers used by both: HTML escaping, paper-plane geometry |
| `js/intro.js` | Tiny head script: hides the hero until its intro animation starts (max 3s) |
| `js/editor.js` | Preview only: renders the preview, edit mode, Save for everyone, Copy content.js |
| `index.html` | The preview page |
| `tools/build.mjs` | `npm run build` → `dist/site/` (production) and `dist/preview/`, plus all build checks |
| `tools/og-image.mjs` | Draws the link-preview picture (1200×630) from the tagline, the mascot and the bundled fonts |
| `assets/eduspace-mascot.png` | Mascot source (300×300; the build makes the sized copies) |

## Motion

- GSAP 3.13 (ScrollTrigger, MotionPathPlugin) and Lenis 1.3.11: bundled in production, from jsDelivr in the preview.
- Text split for motion (hero letters, floating words, scrambles) always keeps a plain copy for screen readers.
- In-page links (nav, hero buttons, tool chips, skip link) all use one helper: with a mouse,
  Lenis scrolls there; on touch, the browser's own smooth `scrollIntoView` (Lenis never runs
  on touch, so phone scrolling is native). Both stop below the fixed nav, using the targets'
  CSS `scroll-margin-top`; without JavaScript the plain anchors use the same margin.
- 1:1 guidance: the red line joining the three steps draws in as you scroll; each number fills
  red when reached.
- Hero: the resume sheet folds (with a small glitch shake) into a paper plane in the
  wing's three reds, breaks the notebook's red margin line and flies off. The plane then
  follows a dotted trail through every tool, banking and leaving red puffs; each number
  badge pings as it passes.
- Hover: headline words and hero letters float up, headlines glitch (red/black split),
  links and kickers scramble, buttons are magnetic, mockups tilt in 3D, a red cursor ring
  follows the mouse. Mockups, steps and the mascot bob gently all the time.
- The tool-name ribbon loops as a marquee and leans with scroll speed. Reviews never auto-scroll.
- Motion always plays: there is no pause button and the system "reduce motion" setting is ignored. Only edit mode (preview) shows a static page
  with every mockup in its finished state.

## Colour theory

Three colours only, from the mascot:

| Token | Hex | Where |
|---|---|---|
| White | `#FFFFFF` | ~60%: page background, cards. Pure white, no cream |
| Black | `#000000` | ~30%: text, reviews band, CTA card, dark chips |
| Wing red `--red` | `#F40000` | ~10%: the brand moment. Big fields, the plane, lines, large text, big buttons |
| Wing mid `--red-mid` | `#BC0808` | small red text on white and small buttons (6.6:1, passes AA) |
| Wing shadow `--red-shade` | `#800404` | hovers, depth, panel gradients |

Why it works: the 60-30-10 split keeps red rare, so it reads as the brand rather than as
noise. Black and white are neutral, so the red is the only hue and has nothing to clash
with. The three reds are the wing's own highlight, mid-tone and shadow, sampled from the
mascot image, so panels shade from `#F40000` to `#800404` like the wing does.

Contrast: white on `#F40000` is 4.3:1, so it is used only for large or bold text (19px+
bold); smaller text on red uses `#BC0808` behind it, or black. Two neutral greys support
the three colours: `#E6E6E6` hairlines and `#4D4D4D` secondary text (8.4:1).

## Debug (preview only; removed from the production build)

- `index.html?p=0.5` freezes the hero at that point of its sequence.
- `index.html?y=3000` opens the page scrolled to that pixel.
