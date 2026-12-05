# St. Sebastian Home — website

Static site: upload the whole folder (overwrite everything) to the GitHub repo
connected to Cloudflare. No build step.

## Pages
- index.html — two screens: the moving picture with "Website in Development",
  then the cube (drag it to turn it)
- mission.html — Our Mission
- place.html — Place and People (Jackson, Amador County, the old country,
  St. Sava Church, relics and treasures, the Argonaut Mine, Serbian Americans,
  Christmas, the community today)
- dabovich.html — St. Sebastian Dabovich
- project.html — Project Information
- team.html — Our Team
- donate.html — Support (SUPPORT in the menu)
- history.html — forwards to place.html (the old History page)

English and Serbian (Cyrillic) on every page; the flag top right switches.
Each paragraph is written to be about as long in Serbian as in English, so
nothing on the page moves much when the language changes. Keep it that way
when you edit: if one version grows, shorten or lengthen the other.

## Design
- Type: Helvetica Neue throughout, as on the VOGELFREI site: body text
  regular, black, 16.3 px; labels, captions and the footer in small grey
  capitals (12 px). In the header, the lettering is traced from the artwork
  (images/title-en.svg, title-sr.svg) and the subtitle is set in Lora
  (fonts/lora-regular.woff), which has both Latin and Cyrillic. The two
  letterings stand on the same line, so the switch does not move them.
- Header and footer: off-white bars, no rules. INFORMATION left (on Project
  Information also a red pulsing EXPLORE, which opens the second homepage
  screen), lettering centred, flag right. Serbian text is ijekavian.
- Pages sit on three equal columns, as on the VOGELFREI site. A block takes
  one, two or all three of them: the first block a picture across two
  columns with label, title and text in the third; text sections the
  heading in the first column and the text across the other two; pictures
  three of one shape side by side, or one across two columns beside one in
  the third. Sections are divided by hairlines. On phones, one column.
- Spacing: one unit in four steps (--sp-xs, --sp-s, --sp-m, --sp-l in
  css/style.css); every gap is one of them.
- Menu (INFORMATION): the page blurs and dims all at once, the items fade in.
  BACK TO START sits apart at the top, SUPPORT in a box at the bottom.
- Placeholder images (images/src/) are pixelated in the browser by
  js/pixel.js, all at one pixel size, the same as the homepage film and the
  cube. Homepage and Project Information use the renderings and plans; the
  other pages use photographs of Jackson, cut up and shuffled so that only
  their colours remain. Every caption reads "Placeholder image".
- Only on Project Information: images zoom inside their frame under the
  cursor (tap to enlarge on phones); the slider opens the Milojević + Wilde
  enlarged view (js/lightbox.js), where the image can then be zoomed.
- The homepage film (js/home.js) draws the renderings in images/video/ as a
  dark, shifting pixel picture that changes scene every few seconds.

## Files
css/style.css · js/ (typeset, transition, lang, menu, pixel, home, cube,
slider, lightbox, zoom) · fonts/ · images/


## Link previews

When a link to the site is pasted into a message or a post, a card shows the
header lettering (`images/share.png`) with the name St. Sebastian Home. The
picture is given as `images/share.png` in each page's `<head>` (the lines
starting `<meta property="og:image"` and `<meta name="twitter:image"`). Once
the site has its own web address, write the full address there, e.g.
`https://www.stsebastianhome.org/images/share.png`: Messages and Slack
manage without it, but WhatsApp and Facebook need it to show the picture.
