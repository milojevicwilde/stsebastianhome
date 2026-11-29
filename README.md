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
fonts/                Liberation Serif (Times New Roman equivalent, Latin + Cyrillic): titles,
                      menu, captions, subtitle, footer — identical in both languages. Licence in fonts/
images/title-*.svg    Header lettering, traced from the artwork
images/pixel/         Pixelated placeholders (generic), stored large with hard edges so zooming stays sharp
```

## Type and colour
- Lettering: traced artwork. Titles, menu, captions, subtitle, footer, buttons: one serif for both
  alphabets. Running text: Helvetica Neue Light (as Milojević + Wilde).
- Colours from the Dušan Milojević site: sky blue `#D3E8F8`, off-white `#FBFAF6`, ink `#1F170E`,
  running text `#3A332B`, grey `#5A6470`, red `#A23425`. EXPLORE pulses like ANFRAGEN there.
- Every paragraph has one width (`--measure`): 31rem, or five grid columns on narrower windows.
- Page titles sit in the header, centred on the page and level with the lettering.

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
