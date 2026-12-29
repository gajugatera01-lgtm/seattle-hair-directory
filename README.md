# Seattle Hair Directory

The site behind **hair.gajugatera.com**: a community list of Black stylists, braiders, locticians and barbers in Seattle and the Puget Sound, compiled by Gaju from the comments on her TikTok video "Where Black people are getting their hair done in Seattle."

It is a static site. There is no server, database or build service; GitHub Pages serves the files in this repository as they are.

## Files

- `index.html`, `about.html` — the pages people visit. Generated; don't edit by hand.
- `data/stylists.json` — every stylist on the list. This is the only file to edit to change a listing.
- `build.js` — turns the JSON into the HTML pages. Run `node build.js` after editing the data.
- `assets/` — stylesheet, filter script, favicon and the social preview image.
- `CNAME` — tells GitHub Pages which domain serves the site.

## Editing a listing

1. Edit `data/stylists.json`.
2. Run `node build.js`.
3. Commit and push `data/stylists.json`, `index.html` and `about.html`.

The date shown as "recommendations as of" comes from `compiledOn` in the JSON.
