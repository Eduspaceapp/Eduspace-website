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
| `sharp` 0.35.5 | Resizes the mascot, favicon and link-preview image (build only) |

There is no `requirements.txt`: nothing here is Python.

## Build and publish

1. Set the live address in **`site.config.json`**: `"siteUrl": "https://the-domain"`. It is
   already set to **`https://eduspace.careers`** (no `www.`: the `.htaccess` redirects `www.`
   to it). It is used for the canonical URL, the link-preview image and `sitemap.xml`.
   (Building without it works, with a warning, for testing.)
2. `npm run build`. The build **stops with a list of problems** if the content is not ready
   for the public: placeholder reviews, a nav link to a missing section, a button without a
   link, a non-https link.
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
  outside script later means adding its domain to that policy** in `tools/build.mjs`.
- `robots.txt` and `sitemap.xml`.

`dist/preview/eduspace-landing.html` is one self-contained file with the editor, for the
shared Claude preview link. It is not for hosting.

## Edit the words

All text and links are in **`js/content.js`**: hero, manifesto, the ten tools (each with its own button link, `href`), reviews,
"How it works", the final call to action and the footer. A tool with `comingSoon: true`
shows a "Coming soon" badge and no button. Only describe what the tools really do.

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

Only real quotes from real users, used with their written permission (keep it on file).
The section is hidden while `reviews.items` is empty; then also remove the Reviews link
from `nav` (the build refuses a nav link to a missing section). The build also refuses
placeholder text such as "Student name".

## Files

| File | What it holds |
|---|---|
| `js/content.js` | All copy and links. The only file most changes need |
| `site.config.json` | Live address, page title, description, theme colour |
| `css/styles.css` | All styles. Colour tokens are at the top |
| `js/mockups.js` | The ten tool mockups and their scroll animations |
| `js/render.js` | Page templates: content + mockups → HTML. Used by the build and the editor |
| `js/main.js` | Runtime: adds motion to the HTML (hero fold, plane flight, journey trail, hover effects); always on, except while the editor holds the page still |
| `js/shared.js` | Helpers used by both: HTML escaping, paper-plane geometry |
| `js/intro.js` | Tiny head script: hides the hero until its intro animation starts (max 3s) |
| `js/editor.js` | Preview only: renders the preview, edit mode, Save for everyone, Copy content.js |
| `index.html` | The preview page |
| `tools/build.mjs` | `npm run build` → `dist/site/` (production) and `dist/preview/` |
| `assets/eduspace-mascot.png` | Mascot source (300×300; the build makes the sized copies) |
| `assets/og-image.png` | Link-preview picture (1200×630) |

## Motion

- GSAP 3.13 (ScrollTrigger, MotionPathPlugin) and Lenis 1.3.11: bundled in production, from jsDelivr in the preview.
- Text split for motion (hero letters, floating words, scrambles, review marquees) always keeps a plain copy for screen readers.
- Hero: the resume sheet folds (with a small glitch shake) into a paper plane in the
  wing's three reds, breaks the notebook's red margin line and flies off. The plane then
  follows a dotted trail through every tool, banking and leaving red puffs; each number
  badge pings as it passes.
- Hover: headline words and hero letters float up, headlines glitch (red/black split),
  links and kickers scramble, buttons are magnetic, mockups tilt in 3D, a red cursor ring
  follows the mouse. Mockups, steps and the mascot bob gently all the time.
- Tool-name ribbon and review rows loop as marquees; the ribbon leans with scroll speed.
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
