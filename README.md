# St. Sebastian Home — website

Static site: upload the whole folder (overwrite everything) to the GitHub repo
connected to Cloudflare. No build step.

## Pages
index.html (two screens: moving picture + "Website in Development", then the
cube), mission, place, history, project, team, donate. English and Serbian
(Cyrillic) on every page; the flag top right switches with a cross-fade.

## Design
- Type: Helvetica Neue everywhere, as on Milojević + Wilde. The only exception
  is the header lettering, traced from the artwork (images/title-en.svg,
  images/title-sr.svg).
- Header: fixed at the top with a hairline rule. INFORMATION far left, the
  lettering and subtitle centred, the flag far right.
- Colours: sky blue #C6E1FB, near-black ink, red #A23425.
- Placeholder images (images/pixel/) are stored small and scaled up with hard
  edges (image-rendering: pixelated), so they are always sharp pixels, never
  blurred.
- Project page: the slider zooms in place on hover (js/zoom.js); nothing
  jumps out of the page.
- Homepage: the picture is drawn live (js/home.js); the cube is turned by
  dragging with mouse or finger (js/cube.js).

## Files
css/style.css · js/ (typeset, transition, lang, brand, menu, home, cube,
slider, zoom) · images/
