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
- donate.html — Donate
- history.html — forwards to place.html (the old History page)

English and Serbian (Cyrillic) on every page; the flag top right switches.

## Design
- Type: Helvetica Neue throughout. In the header, the lettering is traced
  from the artwork (images/title-en.svg, title-sr.svg) and the subtitle is
  set in Lora (fonts/lora-regular.woff), which has both Latin and Cyrillic.
- Header and footer: off-white bars, no rules. INFORMATION left (on Project
  Information also a red pulsing EXPLORE, which opens the second homepage
  screen), lettering centred, flag right. Serbian text is ijekavian.
- Pages follow the Milojević + Wilde project page: image left, label, title,
  text and facts right; then sections on the same two columns, divided by
  hairlines. Team and Donate follow the Milojević + Wilde about and contact pages.
- Placeholder images (images/src/) are pixelated in the browser by
  js/pixel.js, all at one pixel size, the same as the homepage film and the
  cube. Homepage and Project Information use the renderings and plans; the
  other pages use photographs of Jackson. Every caption reads "Placeholder image".
- Only on Project Information: images zoom inside their frame under the
  cursor (tap to enlarge on phones); the slider opens the Milojević + Wilde
  enlarged view (js/lightbox.js), where the image can then be zoomed.
- The homepage film (js/home.js) draws the renderings in images/video/ as a
  dark, shifting pixel picture that changes scene every few seconds.

## Files
css/style.css · js/ (typeset, transition, lang, menu, pixel, home, cube,
slider, lightbox, zoom, lead) · fonts/ · images/


## Link previews

When a link to the site is pasted into a message or a post, a card shows the
header lettering (`images/share.png`) with the name St. Sebastian Home. The
picture is given as `images/share.png` in each page's `<head>` (the lines
starting `<meta property="og:image"` and `<meta name="twitter:image"`). Once
the site has its own web address, write the full address there, e.g.
`https://www.stsebastianhome.org/images/share.png`: Messages and Slack
manage without it, but WhatsApp and Facebook need it to show the picture.
