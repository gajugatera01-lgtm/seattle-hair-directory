#!/usr/bin/env node
// Builds index.html, about.html, sitemap.xml and robots.txt from data/stylists.json.
// Run: node build.js
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const hash = f => crypto.createHash("md5").update(fs.readFileSync(path.join(__dirname, f))).digest("hex").slice(0, 8);
const CSS_V = hash("assets/styles.css"), JS_V = hash("assets/app.js");

const SITE = "https://hair.gajugatera.com";
const TITLE = "Where Black People Are Getting Their Hair Done in Seattle";
const DESC = "A community directory of Black stylists, braiders, locticians and barbers in Seattle and the Puget Sound, compiled from recommendations on Gaju's TikTok. Search by style and area, then book directly.";
const ROOT = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data/stylists.json"), "utf8"));
const S = data.stylists;

const STYLE_ORDER = ["Braids", "Locs", "Twists", "Silk press & blowouts", "Sew-ins & weaves", "Wigs & installs", "Extensions", "Natural & curly care", "Curly cuts", "Color", "Relaxers", "Barber & fades", "Kids", "Men's styles", "Bridal & events", "Hair loss & treatments", "Makeup"];
const AREAS = [["all", "All areas"], ["Seattle", "Seattle"], ["South King County", "South King County (Renton, Kent, Tukwila, Des Moines, Federal Way)"], ["Eastside", "Eastside (Bellevue, Redmond, Duvall)"], ["North", "North (Shoreline, Lynnwood, Everett)"], ["Tacoma & Pierce", "Tacoma & Pierce County"], ["Mobile", "Mobile / comes to you"], ["Not listed", "Location not listed"]];
const EXTRAS = [["ig", "On Instagram"], ["tt", "On TikTok"], ["mobile", "Travels to you"], ["budget", "Budget-friendly"]];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const longDate = iso => new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
const compiled = longDate(data.compiledOn);
const firstCompiled = longDate(data.firstCompiledOn || data.compiledOn);

const used = new Set(S.flatMap(d => d.styles));
const styleChips = STYLE_ORDER.filter(s => used.has(s));
const plain = n => n.replace(/^@/, "");
const byRecs = (a, b) => b.mentions - a.mentions || plain(a.name).localeCompare(plain(b.name));

const FOLDER = `<svg class="folder" viewBox="0 0 64 52" aria-hidden="true"><path d="M4 10a4 4 0 0 1 4-4h17l6 6h25a4 4 0 0 1 4 4v26a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#5aa2f2"/><path d="M4 19h56v21a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="#85c1ff"/></svg>`;
const SEL = t => `<span class="sel"><i></i>${t}<i></i></span>`;

function links(d) {
  const out = [];
  if (d.platform === "search") {
    const q = d.searchQuery || (d.name.replace(/\s*\(.*\)/, "") + " hair Seattle");
    out.push(`<a class="pill" href="https://www.google.com/search?q=${encodeURIComponent(q)}" target="_blank" rel="noopener">search google for them</a>`);
    return out.join("");
  }
  if (d.instagram) out.push(`<a class="pill" href="https://www.instagram.com/${esc(d.instagram)}/" target="_blank" rel="noopener">instagram @${esc(d.instagram)}</a>`);
  if (d.tiktok) out.push(`<a class="pill" href="https://www.tiktok.com/@${esc(d.tiktok)}" target="_blank" rel="noopener">tiktok @${esc(d.tiktok)}</a>`);
  return out.join("");
}

function card(d) {
  const thin = !!d.alsoMentioned;
  const hay = [d.name, d.instagram, d.tiktok, d.location, d.area, d.booking, d.quote, ...d.styles].filter(Boolean).join(" ");
  const recs = d.mentions > 1 ? `<p class="recs">recommended by ${d.mentions} people</p>` : "";
  const styles = d.styles.length ? `<ul class="styles">${d.styles.map(s => `<li>${esc(s)}</li>`).join("")}</ul>` : "";
  const quote = d.quote ? `<blockquote class="quote">\u201c${esc(d.quote)}\u201d<cite>from the comments</cite></blockquote>` : "";
  const book = d.booking ? `<p class="book"><b>Booking:</b> ${esc(d.booking)}</p>` : "";
  const warn = d.warning ? `<p class="warn">${esc(d.warning)}</p>` : "";
  return `<article class="card reveal${thin ? " thin" : ""}" id="${d.id}" data-name="${esc(d.name)}" data-area="${esc(d.area)}" data-styles="${esc(d.styles.join("|"))}" data-tags="${esc((d.tags || []).join("|"))}" data-platform="${d.platform}" data-mentions="${d.mentions}" data-thin="${thin ? 1 : 0}" data-hay="${esc(hay)}">
${recs}<h3>${esc(d.name)}</h3>
<p class="where">${esc(d.location)}</p>
${styles}${quote}${book}${warn}<div class="links">${links(d)}</div>
</article>`;
}

function head({ title, desc, url, extra = "", skip = "Skip to the list" }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#b9d6f6">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Seattle Hair Directory by Gaju">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/assets/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="stylesheet" href="assets/styles.css?v=${CSS_V}">
${extra}</head>
<body>
<script>document.documentElement.classList.add("js")</script>
<a class="skip" href="#main">${skip}</a>
<div class="sky" aria-hidden="true"></div>
<div class="wrap">
`;
}

function masthead(current) {
  const cur = p => (p === current ? ' aria-current="page"' : "");
  return `<header class="top">
<a class="brand" href="./">Seattle Hair Directory ${SEL("by Gaju")}</a>
<nav class="nav" aria-label="Site">
<a class="pill" href="./"${cur("home")}>home</a>
<a class="pill" href="./#list">the list</a>
<a class="pill" href="./#also">also mentioned</a>
<a class="pill" href="about.html"${cur("about")}>about</a>
</nav>
</header>
`;
}

function footer() {
  return `<footer class="foot">
<p class="madeby reveal">made by <span class="hl">Gaju</span></p>
<ul class="folders reveal">
<li><a href="https://www.tiktok.com/@gajunotfound" target="_blank" rel="noopener">${FOLDER}<span>tiktok<br>@gajunotfound</span></a></li>
<li><a href="https://www.instagram.com/gaju.jpeg/" target="_blank" rel="noopener">${FOLDER}<span>instagram<br>@gaju.jpeg</span></a></li>
<li><a href="https://ko-fi.com/gajunotfound" target="_blank" rel="noopener">${FOLDER}<span>buy me<br>a coffee</span></a></li>
<li><a href="https://linktr.ee/gajunotfound" target="_blank" rel="noopener">${FOLDER}<span>everything<br>else</span></a></li>
<li><a href="about.html">${FOLDER}<span>about<br>this list</span></a></li>
</ul>
<div class="small">
<p>Every stylist here was recommended by someone in the comments on my TikTok video of the same name, or on its Instagram post. I pulled the names into one place, looked up each profile, and noted what they do, where they are and how to book. Comments collected through ${compiled}. The list isn't updated regularly.</p>
<p>A listing isn't an endorsement, review or guarantee, and I'm not affiliated with or paid by anyone on it. Details came from public profiles and may have changed. Confirm prices, location and policies directly with the stylist, and only pay deposits through their official booking link. <a href="about.html#disclaimer">Full disclaimer.</a></p>
<p>If this list helped you find your person, a coffee is a nice thank you. It goes to me for putting the list together, not to the stylists.</p>
</div>
<div class="colophon">
<span>&copy; 2026 Gaju (@gajunotfound). Share the link freely. Please don't republish the list without credit.</span>
<span>hair.gajugatera.com</span>
</div>
</footer>
</div>
`;
}

// ---------- index.html ----------
const main = S.filter(d => !d.alsoMentioned).sort(byRecs);
const thin = S.filter(d => d.alsoMentioned).sort(byRecs);

const jsonld = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: TITLE,
  description: DESC,
  url: SITE + "/",
  numberOfItems: S.length,
  itemListElement: [...main, ...thin].map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.name, url: `${SITE}/#${d.id}` }))
};

let index = head({ title: `${TITLE} · a directory by Gaju`, desc: DESC, url: SITE + "/", extra: `<script type="application/ld+json">${JSON.stringify(jsonld)}</script>\n` });
index += masthead("home");
index += `<main>
<section class="hero" id="top">
<h1><span>where <em class="hl">Black people</em></span><span>are getting their hair done in <em class="it">Seattle.</em></span></h1>
<p class="sub">coming straight from ${SEL("Seattle natives")} in one searchable list</p>
<a class="scroll" href="#start">scroll<b></b></a>
</section>

<section class="intro-grid" id="start">
<div class="reveal">
<p class="lead">every stylist, braider, loctician and barber people recommended in the comments of one of my videos.</p>
<ul class="facts">
<li><b>${S.length}</b> stylists and shops</li>
<li><b>${styleChips.length}</b> specialties</li>
<li>as of <b>${compiled.toLowerCase()}</b></li>
</ul>
</div>
<article class="note reveal" aria-label="A note before you scroll">
<div class="note-bar"><span class="back">Notes</span><span class="dots">&middot;&middot;&middot;</span></div>
<h2><mark>a note before you scroll</mark></h2>
<p>this is a list of what people recommended, not a review site.</p>
<ul>
<li>i'm not affiliated with anyone on it</li>
<li>i can't vouch for bookings, deposits or results</li>
<li>check each stylist's page before you pay anything</li>
<li>last updated ${compiled.toLowerCase()}, not kept current after that</li>
</ul>
</article>
</section>

<div class="section-head reveal" id="list">
<h2 class="h2">the <em class="hl">list</em></h2>
</div>

<div class="tools" role="search" id="main" tabindex="-1">
<div class="tools-row">
<input class="field" id="q" type="search" placeholder="search a name, handle, style or neighborhood" aria-label="Search stylists">
<select class="field" id="area" aria-label="Area">${AREAS.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join("")}</select>
<select class="field" id="sort" aria-label="Sort"><option value="m">Most recommended</option><option value="n">A to Z</option></select>
</div>
<div class="tools-row"><span class="lbl">style</span><div class="chips" id="styles">${styleChips.map(s => `<button type="button" class="chip" data-s="${esc(s)}" aria-pressed="false">${esc(s)}</button>`).join("")}</div></div>
<div class="tools-row"><span class="lbl">also</span><div class="chips" id="extras">${EXTRAS.map(([v, t]) => `<button type="button" class="chip" data-e="${v}" aria-pressed="false">${esc(t)}</button>`).join("")}</div><span class="count" id="count" role="status" aria-live="polite" aria-atomic="true">${S.length} stylists</span><button class="clear" id="clear" type="button" hidden>clear filters</button></div>
</div>

<div class="grid" id="grid" style="margin-top:18px">
${main.map(card).join("\n")}
</div>
<p class="empty" id="empty" hidden>no stylists match those filters. try fewer styles or a different area.</p>

<section id="thinSection">
<div class="section-head reveal" id="also">
<div class="with-folder">${FOLDER}<h2 class="h2">also <em class="hl">mentioned</em></h2></div>
<p>people named these stylists in the comments, but there wasn't enough detail to say what they do or where. check their page before booking.</p>
</div>
<div class="grid thin-grid" id="thin">
${thin.map(card).join("\n")}
</div>
</section>
</main>
`;
index += footer();
index += `<script src="assets/app.js?v=${JS_V}" defer></script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, "index.html"), index);

// ---------- about.html ----------
let about = head({ title: `About · ${TITLE}`, desc: "How Gaju's Seattle hair directory was put together, what it is and isn't, and the full disclaimer.", url: SITE + "/about.html", skip: "Skip to content" });
about += masthead("about");
about += `<section class="page-hero">
<h1>about this <em class="hl">list</em></h1>
</section>
<main class="prose reveal" id="main" tabindex="-1">
<p class="lede">I made a TikTok asking where Black people in Seattle get their hair done. The comments filled up with names. This site is those names, organized.</p>

<h2>How it was made</h2>
<p>I went through every comment on the video, pulled out each stylist, salon and barber that was recommended, and looked up their public profile. For each one I noted what they do, where they work and how they take bookings, as it appeared on their page at the time. When several people named the same person, the listing says so.</p>
<p>Stylists with a clear profile and location are in the main list. People who were named without enough detail to say what they do or where are under "Also mentioned." A few were only a name with no page I could find, so those link to a web search instead.</p>

<h2>Is it updated?</h2>
<p>Not regularly. It was first put together on ${firstCompiled} and last updated ${compiled}, from the comments on the TikTok video and on its Instagram post. Recommendations added after that date aren't included, and details on each stylist's page may have changed since. Treat it as a starting point, then check the stylist's own page.</p>

<h2>Who's behind it</h2>
<p>I'm Gaju. I make videos on TikTok and work in product. You can find me on <a href="https://www.tiktok.com/@gajunotfound" target="_blank" rel="noopener">TikTok</a>, <a href="https://www.instagram.com/gaju.jpeg/" target="_blank" rel="noopener">Instagram</a>, or everywhere at <a href="https://linktr.ee/gajunotfound" target="_blank" rel="noopener">linktr.ee/gajunotfound</a>. If the list helped you find your person, you can <a href="https://ko-fi.com/gajunotfound" target="_blank" rel="noopener">buy me a coffee</a>. That goes to me for putting it together, not to the stylists.</p>

<h2 id="disclaimer">Disclaimer</h2>
<p>This site is a community list of recommendations collected from public comments on the video "Where Black people are getting their hair done in Seattle," as of ${compiled}. It is not updated regularly.</p>
<p>A listing here is not an endorsement, review or guarantee. I am not affiliated with, paid by, or responsible for any stylist, salon or barber listed, or for any booking, deposit, payment, service or outcome. Details come from each stylist's public profile at the time and may have changed. Confirm prices, location, policies and availability directly with the stylist, and only pay deposits through their official booking link.</p>
<p>"Recommended by X people" counts the comments that mentioned a stylist. It is not a rating.</p>
<p>Booking details, including any phone numbers and email addresses, were copied from each stylist's own public page or post. Nothing about visitors is collected: the site has no forms, accounts, cookies or analytics.</p>
<p>If you're listed here and want something corrected or removed, including a phone number or email, message me on <a href="https://www.instagram.com/gaju.jpeg/" target="_blank" rel="noopener">Instagram</a>.</p>
</main>
`;
about += footer();
about += `<script src="assets/app.js?v=${JS_V}" defer></script>\n</body>\n</html>\n`;
fs.writeFileSync(path.join(ROOT, "about.html"), about);

// ---------- sitemap, robots, CNAME ----------
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>${SITE}/</loc></url>
<url><loc>${SITE}/about.html</loc></url>
</urlset>
`);
fs.writeFileSync(path.join(ROOT, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(path.join(ROOT, "CNAME"), "hair.gajugatera.com\n");

console.log(`Built index.html (${main.length} + ${thin.length} stylists), about.html, sitemap.xml, robots.txt, CNAME`);
