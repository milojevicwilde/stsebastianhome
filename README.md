# St. Sebastian Home — Дом Светог Севастијана

Static site: plain HTML/CSS/JS, no build step. Upload the folder contents to the repository
(Cloudflare Pages / GitHub Pages: no build command, output directory root).

```
index.html                 Homepage: a globe to turn by dragging; click the red dot for Jackson
mission.html, place.html, history.html, project.html, team.html, donate.html
                           Content pages (English + Serbian), each with a pixelated image placeholder
css/style.css              All styling — colours, spacing, menu, language fade
js/lang.js                 English / Serbian switch (cross-fade; remembered while browsing)
js/menu.js                 Menu open/close
js/globe.js                Homepage globe (d3-geo in js/vendor; coastlines from the jsDelivr CDN)
js/transition.js           Page-to-page fade (same as Milojević + Wilde)
js/typeset.js              Line breaks: last line ≥ 3 words, no line ending on "of/the/and/и/у…"
images/title-en.svg, title-sr.svg   Header lettering, traced from the artwork
images/favicon.svg         Tab icon: the red S of the lettering on the site blue
images/pixel/              32×24 pixelated placeholders — replace with real images (same names, any size)
```

## Design rules (same system as Milojević + Wilde)
- **Spacing:** one unit, `--s3` = the visible gap between the header lettering and the header rule,
  used between all blocks (header rule → first line, title → text, last block → footer, footer).
  Text boxes are trimmed to their letters so the gaps match by eye. `--s2` inside blocks, `--s1` small.
- **No needless scrolling:** pages fill the window exactly; they scroll only when the content needs it.
- **Line breaks:** a paragraph's last line never has fewer than three words; no line ends on a small
  word; menu items never break over two lines.
- **Colours:** bright, saturated blue `#4A8CF2`, near-black ink `#141A26`, the lettering's red `#9E3729`
  (also used for THE PROJECT in the menu).

## Languages
Opens in English. The flag cross-fades every text into Serbian (Cyrillic) and back; nothing moves.
The choice is kept while browsing this visit, so other pages open in the same language.
Each text exists twice in the HTML: `<span data-l="en">…</span><span data-l="sr">…</span>`.

## Menu
Menu icon next to the flag. Opening: a soft blur and blue veil wash down over the whole page from the
top, and the items appear one after another, top to bottom, centred. Closes with the X, Escape, or a
click outside the items. To add or rename items, edit the menu list (it is the same in every page),
e.g. with a find-and-replace across the HTML files.

## Replacing a placeholder image
Put the real image in `images/`, change the `src` of the `<img>` in that page's `<figure class="pix">`,
and remove `image-rendering: pixelated` from `.pix img` in `css/style.css` once all are real.

## Editing text
Each paragraph exists in both languages:
`<p><span class="bi-block"><span data-l="en">English…</span><span data-l="sr" lang="sr-Cyrl">Српски…</span></span></p>`
