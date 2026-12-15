# Eduspace AI landing page

A static landing page (HTML, CSS, JavaScript). No server code, no database.

## Setup

Install [Node.js](https://nodejs.org) 20.9 or newer, then run once in this folder:

```
npm install
```

## Preview

Double-click `index.html`. Add `?edit` to the URL to edit text on the page.

## Publish

1. Run `npm run build`. It stops with a list of problems if anything is wrong.
2. Upload everything inside `dist/site/` (including the hidden `.htaccess`) to the
   `/eduspace.careers` folder on the server, replacing what is there.

## Change text or links

All text and links are in `js/content.js`. Change it, then build and upload again.

- Booking link: `links.booking` (a `https://meetings.hubspot.com/...` link)
- Assessment link: `links.assessment` (a `https://eduspace.app/...` link)
- Hero badge: `hero.proof` as `{ before: 'Worked with', number: '3,000+', after: 'job seekers globally' }`
- Nav links (desktop bar and phone menu): `nav`
- Reviews (the cards in the red ribbon): add to `reviews.items` as
  `{ name: 'First Last', role: 'Role', rating: 5, quote: 'Their words.' }`.
  Only real reviews, used with permission.
- Visa stories (the Reviews section): add to `reviews.wins.items` as `{ source: 'Shared on WhatsApp', quote: '...' }`

## Files

| File | What |
|---|---|
| `js/content.js` | All text and links |
| `site.config.json` | Live address, page title, description |
| `css/styles.css` | All styles |
| `js/render.js` | Page layout |
| `js/main.js` | Animations, the phone menu, the review ribbon (speed: `RIBBON_SPEED`) and the booking calendar |
| `js/shared.js` | Shared code, including the breakpoints (`BP`) |
| `tools/build.mjs` | The build |

## Colours

| Colour | Hex |
|---|---|
| White (background) | `#FFFFFF` |
| Black (text) | `#000000` |
| Brand red (buttons, highlights) | `#BC0808` |

## Screen sizes

One set of breakpoints for the whole site (`BP` in `js/shared.js`; the build refuses any other width in `css/styles.css`):

| Device | Width | Layout |
|---|---|---|
| Phone | up to 599px | one column, menu button |
| Tablet | 600px to 899px | one column, menu button |
| Desktop | 900px and up | two columns, links in the bar |
