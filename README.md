# St. Sebastian Home — website

Static site: upload the whole folder (overwrite everything) to the GitHub repo
connected to Cloudflare. No build step.

## Pages
- index.html — two screens: the moving picture with "Website in Development",
  then the cube (drag it to turn it)
- mission.html — Our Mission
- place.html — About the Place and People (Jackson, Amador County, the Serbian
  community, St. Sava Church, the Argonaut Mine, John C. Begovich, Christmas)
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
- Header: off-white bar, no rule. INFORMATION and a red pulsing EXPLORE on the
  left (EXPLORE opens the second homepage screen), lettering centred, flag right.
- Pages follow the Milojević + Wilde project page: image left, label, title,
  text and facts right; then sections on the same two columns, divided by
  hairlines. Team and Donate follow the Milojević + Wilde about and contact pages.
- Placeholder images (images/pixel/) are small fragments of the project
  renderings and plans, pixelated so they are not recognisable. Every caption
  reads "Placeholder image".
- Images zoom inside their frame when the cursor crosses them; on phones and
  tablets, tap to enlarge, move around, tap to close.
- The homepage film (js/home.js) draws the renderings in images/video/ as a
  dark, shifting pixel picture that changes scene every few seconds.

## Files
css/style.css · js/ (typeset, transition, lang, brand, menu, home, cube,
slider, zoom, lead) · fonts/ · images/
