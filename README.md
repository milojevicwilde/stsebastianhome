# St. Sebastian Home — Дом Светог Севастијана

Static site: plain HTML/CSS/JS, no build step. Upload the folder contents to the repository
(Cloudflare Pages / GitHub Pages: no build command, output directory root).

```
index.html            Homepage: two screens. 1) moving pixel picture (left edge on the centre line),
                      tagline, pulsing EXPLORE. 2) interactive pixelated model. Scroll, swipe,
                      arrow keys or EXPLORE slide between them; index.html#explore opens screen 2.
mission.html, place.html, history.html, team.html, donate.html   Content pages
project.html          Project information: rigid layout, centred slider (click to enlarge, hover to zoom)
css/style.css         All styling: colours, spacing, grid, menu, homepage, slider, enlarged image
js/home.js            Homepage: moving picture + two-screen paging
js/model.js           Homepage: pixelated 3D model that turns with the pointer (drag on touch)
js/slider.js, js/lightbox.js   Project slider and enlarged image (from Milojević + Wilde)
js/brand.js           Fits the subtitle to the exact width of the name
js/lang.js            English / Serbian switch (cross-fade; remembered while browsing)
js/menu.js            INFORMATION menu
js/typeset.js         Line breaks: last line ≥ 3 words; no line ending on "of / the / and / и / у …"
js/transition.js      Page-to-page fade
fonts/                Libre Baskerville (+ Liberation Serif for Cyrillic): titles, menu, captions, footer
                      Heros Condensed (+ Liberation Sans Narrow for Cyrillic): subtitle under the name
                      Licences in fonts/
images/title-*.svg    Header lettering, traced from the artwork
images/pixel/         Pixelated placeholders (generic, not from the project renderings)
```

## Type and colour
- Lettering: traced artwork. Titles, menu, captions, footer, buttons: Libre Baskerville, capitals
  (as the Milojević + Wilde wordmark). Running text: Helvetica Neue Light (as Milojević + Wilde).
- Blue `#2E9BFF`, ink `#0E1424`, red `#9E3729`.

## Layout
- Header (name + subtitle) scrolls away; flag + INFORMATION stay fixed top right, with a soft blur
  behind them. No rules in header or footer.
- Content pages use a 12-column grid and a few block types (in the generator they are `split`,
  `bleed`, `center`, `pair`, `textblk`): image beside text aligned to the image's top edge, image above
  text, full-bleed panorama, two images, text alone. Phones stack everything.

## Replacing placeholders
- Images: put real images in `images/`, change the `src` in the page. Remove `image-rendering:
  pixelated` from `.pix img` in `css/style.css` once all are real. Captions sit in `<figcaption>`.
- Project slider: the image list and captions are in the `<script>` at the end of `project.html`
  (`SLIDER_IMAGES`, `SLIDER_CAPTIONS`).
- Homepage video: replace the canvas in `.hero-video` with `<video autoplay muted loop playsinline>`.
- Interactive model: `js/model.js`.

## Text
Every text exists in both languages: `<span data-l="en">…</span><span data-l="sr">…</span>`.
