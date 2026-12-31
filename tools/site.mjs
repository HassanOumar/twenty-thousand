// node tools/site.mjs   Makes the folder dist/pages, as it is put online: the game with everything that search engines and shared links want to know.
// Then: cd dist/pages, wrangler pages deploy site
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { root, read } from './files.mjs';

const HOME = 'https://twenty-thousand.pages.dev/',
  NAME = 'Twenty Thousand',
  TITLE = 'Twenty Thousand: a free browser game, one brush against an army',
  TEXT = 'Draw rings of gunpowder round an army of clay soldiers and blow them up. A free action game for the browser, with nothing to install.',
  CARD = `${HOME}card.jpg`,
  SEEN = 'The title of Twenty Thousand: a hero in a straw hat and a fire dragon in the middle of a huge army at night',
  FIRST = '2026-12-30',
  to = path.join(root, 'dist', 'pages'),
  site = path.join(to, 'site'),
  put = (from, name = path.basename(from)) => fs.copyFileSync(path.join(root, from), path.join(site, name));
fs.rmSync(to, { recursive: true, force: true });
fs.mkdirSync(site, { recursive: true });
fs.cpSync(path.join(root, 'tools/pages/public'), site, { recursive: true });
fs.cpSync(path.join(root, 'tools/pages/functions'), path.join(to, 'functions'), { recursive: true });
put('LICENSE');
put('docs/trailer.mp4');
put('src/pages/icon.svg');
execFileSync(process.execPath, [path.join(root, 'tools/build.mjs'), path.join(site, 'index.html')]);

const about = {
    '@context': 'https://schema.org',
    '@type': ['VideoGame', 'WebApplication'],
    name: NAME,
    url: HOME,
    description: TEXT,
    image: CARD,
    genre: ['Action', 'Arcade'],
    gamePlatform: 'Web browser',
    applicationCategory: 'GameApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Needs WebGL 2',
    playMode: 'SinglePlayer',
    inLanguage: 'en',
    isAccessibleForFree: true,
    datePublished: FIRST,
    license: `${HOME}LICENSE`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    trailer: { '@type': 'VideoObject', name: `${NAME}, the trailer`, description: 'One minute of the game, with sound.', thumbnailUrl: CARD, contentUrl: `${HOME}trailer.mp4`, uploadDate: `${FIRST}T12:00:00Z`, duration: 'PT1M' },
  },
  tag = (kind, name, content) => `<meta ${kind}="${name}" content="${content}">`,
  head = [
    `<link rel="canonical" href="${HOME}">`,
    '<link rel="icon" href="/favicon.ico" sizes="48x48">',
    '<link rel="icon" type="image/svg+xml" href="/icon.svg">',
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
    // an app that can be installed and played offline (tools/pages/public/sw.js). The settings offer it (`installer`, pages/sheets.js); on an iPhone one adds it to the home screen
    '<link rel="manifest" href="/manifest.webmanifest">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    `<meta name="apple-mobile-web-app-title" content="${NAME}">`,
    `<script>addEventListener('beforeinstallprompt',(e)=>{e.preventDefault();window.installer=e});addEventListener('appinstalled',()=>{window.installer=null;navigator.storage?.persist?.()});if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))</script>`,
    ...[['type', 'website'], ['site_name', NAME], ['title', TITLE], ['description', TEXT], ['url', HOME], ['image', CARD], ['image:width', 1200], ['image:height', 630], ['image:alt', SEEN]].map(([k, v]) => tag('property', `og:${k}`, v)),
    ...[['card', 'summary_large_image'], ['title', TITLE], ['description', TEXT], ['image', CARD], ['image:alt', SEEN]].map(([k, v]) => tag('name', `twitter:${k}`, v)),
    `<script type="application/ld+json">${JSON.stringify(about)}</script>`,
  ].join('\n'),
  // The game is painted; these are its words for whoever cannot see a picture: a screen reader, a search engine.
  words = `<div style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"><h1>${NAME}</h1><p>One brush against an army. You are the apprentice of a firework master, alone against twenty thousand clay soldiers. Wherever you run, your brush leaves a line of gunpowder. Close the line and it is a ring; a ring explodes, with everybody inside.</p><p><a href="/trailer.mp4" tabindex="-1">The trailer</a></p></div>
<noscript><p style="position:fixed;inset:auto 0 12vh;text-align:center">${NAME} needs JavaScript.</p></noscript>`,
  file = path.join(site, 'index.html');
let page = fs.readFileSync(file, 'utf8');
const swap = (a, b) => {
  if (page.split(a).length !== 2) throw new Error(`not once in the page: ${a}`);
  page = page.replace(a, () => b);
};
swap(`<title>${NAME}</title>`, `<title>${TITLE}</title>`);
swap(`<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(read('pages/icon.svg').trim())}">`, head);
swap('</style></head><body>\n', `</style></head><body>\n${words}\n`);
fs.writeFileSync(file, page);
fs.writeFileSync(path.join(site, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${HOME}sitemap.xml\n`);
fs.writeFileSync(path.join(site, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${HOME}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url></urlset>\n`);
console.log(to, fs.readdirSync(site).join(' '));
