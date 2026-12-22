/* Builds the AI- and crawler-friendly files for FremontCaByTheNumbers.com.
 * Run from anywhere:  node build_ai_files.js <site folder> [YYYY-MM-DD]
 * Needs Playwright. Steps: (1) write plain page shells, (2) render every page in a headless browser,
 * (3) write the final shells (pre-rendered content + JSON-LD), llms.txt, llms-full.txt and robots.txt. */
const fs = require('fs'), path = require('path'), cp = require('child_process'), crypto = require('crypto');
const { chromium } = require('playwright');

const SITE = path.resolve(process.argv[2] || '.');
const MODIFIED = process.argv[3] || new Date().toISOString().slice(0, 10);
const NAME = 'FremontCaByTheNumbers.com';
const ORIGIN = 'https://fremontcabythenumbers.com';  // canonical address: sitemap, robots and canonical tags
// seo: the <title> (keyword first; " · NAME" is added on inner pages). desc: meta description, under ~155 characters.
const SRC = ' Every figure links to its source.';
const PAGES = [
  { file: 'index', label: 'Overview', title: NAME, type: 'WebSite', seo: 'Fremont, CA by the Numbers: Rent, Schools, Crime & Jobs', desc: 'Fremont, California in numbers: rent, home prices, schools, crime, jobs and health. Free and open public data.' + SRC },
  { file: 'rent', label: 'Rent & Housing', title: 'Rent and housing costs in Fremont, CA', seo: 'Fremont, CA Rent & Home Prices', desc: 'Fremont, CA rent, home values, housing stock, new homes, utility bills, internet and child care costs.' + SRC },
  { file: 'schools', label: 'Schools', title: 'Fremont, CA schools: rankings and test scores', seo: 'Fremont Schools: Rankings & Test Scores', desc: 'Fremont Unified graduation rates, test scores, high school rankings and a finder for every school.' + SRC },
  { file: 'food', label: 'Food', title: 'Food and grocery prices in Fremont, CA', seo: 'Fremont, CA Grocery & Food Prices', desc: 'Fremont, CA grocery budgets, food price inflation, restaurants and grocery stores.' + SRC },
  { file: 'parks', label: 'Parks & Events', title: 'Parks, trails and events in Fremont, CA', seo: 'Fremont Parks, Trails & Events', desc: 'Fremont, CA parks, trails, annual events, community facilities and weather.' + SRC },
  { file: 'city', label: 'City Data', title: 'City of Fremont, CA: population, budget and services', seo: 'Fremont, CA Population, Budget & City Data', desc: 'Fremont, CA population, households, city budget, elections, city services, transit and national rankings.' + SRC },
  { file: 'safety', label: 'Crime & Safety', title: 'Crime and safety in Fremont, CA', seo: 'Fremont, CA Crime & Safety Data', desc: 'Fremont, CA crime, police, fire department and traffic crash figures, with each dataset’s caveats.' + SRC },
  { file: 'health', label: 'Health Care', title: 'Hospitals and health care in Fremont, CA', seo: 'Fremont, CA Hospitals & Health Data', desc: 'Fremont, CA hospitals and their ratings, health coverage, clinics and community health.' + SRC },
  { file: 'jobs', label: 'Jobs', title: 'Jobs, wages and unemployment in Fremont, CA', seo: 'Fremont, CA Jobs, Wages & Unemployment', desc: 'Fremont, CA unemployment, income, largest employers, wages, industries and commuting.' + SRC },
  { file: 'startups', label: 'Startups', title: 'Startups and manufacturing in Fremont, CA', seo: 'Fremont, CA Startups & Manufacturing', desc: 'Fremont, CA startups: companies, funding rounds, the manufacturing base and rankings.' + SRC },
  { file: 'average-rent', label: 'Average rent', title: 'Average rent in Fremont, CA', type: 'WebPage', seo: 'Average Rent in Fremont, CA', desc: 'What rent costs in Fremont, CA: typical asking rent, the Census median for all renters, and rent by bedroom count.' + SRC },
  { file: 'population', label: 'Population', title: 'Population of Fremont, CA', type: 'WebPage', seo: 'Population of Fremont, CA', desc: 'How many people live in Fremont, CA: the latest state estimate, the 2020 Census count, growth since 1960, and its county.' + SRC },
  { file: 'home-prices', label: 'Home prices', title: 'Home prices in Fremont, CA', type: 'WebPage', seo: 'Home Prices in Fremont, CA', desc: 'What homes cost in Fremont, CA: Zillow’s typical home value, the median sale price, prices by ZIP code and the trend since 2015.' + SRC },
  { file: 'median-income', label: 'Median income', title: 'Median household income in Fremont, CA', type: 'WebPage', seo: 'Median Household Income in Fremont, CA', desc: 'Median household income in Fremont, CA, income per person, high earners, poverty and full-time earnings, from the Census.' + SRC },
  { file: 'unemployment-rate', label: 'Unemployment rate', title: 'Unemployment rate in Fremont, CA', type: 'WebPage', seo: 'Unemployment Rate in Fremont, CA', desc: 'The latest unemployment rate in Fremont, CA, compared with Alameda County and California, by month since 2019.' + SRC },
  { file: 'crime-rate', label: 'Crime rate', title: 'Crime rate in Fremont, CA', type: 'WebPage', seo: 'Crime Rate in Fremont, CA', desc: 'Violent and property crime rates in Fremont, CA, compared with California and the U.S., and reported crimes by year.' + SRC },
  { file: 'best-high-schools', label: 'Best high schools', title: 'Best high schools in Fremont, CA', type: 'WebPage', seo: 'Best High Schools in Fremont, CA (2026–27 Rankings)', desc: 'Fremont Unified’s high schools ranked: U.S. News state and national ranks, graduation, AP and 11th-grade test results.' + SRC },
  { file: 'weather', label: 'Weather', title: 'Weather in Fremont, CA by month', type: 'WebPage', seo: 'Weather in Fremont, CA by Month', desc: 'Typical highs, lows and rain in Fremont, CA for each month, from NOAA’s 1991–2020 climate normals.' + SRC },
  { file: 'demographics', label: 'Demographics', title: 'Demographics of Fremont, CA', type: 'WebPage', seo: 'Fremont, CA Demographics: Race, Age & Ethnicity' },
  { file: 'languages', label: 'Languages', title: 'Languages spoken in Fremont, CA', type: 'WebPage', seo: 'Languages Spoken in Fremont, CA' },
  { file: 'commute', label: 'Commuting', title: 'Commuting in Fremont, CA', type: 'WebPage', seo: 'Commute Times in Fremont, CA' },
  { file: 'sources', label: 'About & Sources', title: 'About, Sources & Methodology', type: 'AboutPage', seo: 'About, Sources & Methodology', desc: 'Why FremontCaByTheNumbers.com exists (fair, free access to public data), plus its methods, limits, datasets and every source page.' }
];
// Generated pages, placed before About & Sources: one per school (js/pages/school.js) and one per ZIP code (js/pages/zip.js).
// script: the page spec to load (default: file); attrs: extra attributes on its script tag; parent: the middle breadcrumb; about: JSON-LD for the subject.
const read = ds => JSON.parse(fs.readFileSync(path.join(SITE, 'data', ds + '.json'), 'utf8'));
const usd = n => '$' + Number(n).toLocaleString('en-US'), int = n => Number(n).toLocaleString('en-US'), pct = n => (Math.round(n * 10) / 10).toFixed(1) + '%';
const slug = n => String(n).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');   // same rule as schoolLink() in js/fbn.js
const SCHOOLS = read('school_list').map(s => ({
  file: slug(s.full_name), label: s.full_name + ' School', type: 'WebPage', script: 'school', attrs: ' data-school="' + s.full_name + '"', parent: { name: 'Schools', file: 'schools' },
  seo: s.full_name + ' School, Fremont: ' + (s.ela != null ? 'Test Scores' : 'Enrollment & Data'),
  desc: (s.ela != null ? pct(s.ela) + ' of students meet the English standard and ' + pct(s.math) + ' math at ' : '') + s.full_name + ' School in Fremont, CA' + (s.ela != null ? '. ' : ': ') + int(s.enrollment) + ' students, grades ' + s.grades + '. Sources linked.',
  about: { '@type': { Elementary: 'ElementarySchool', Middle: 'MiddleSchool', High: 'HighSchool' }[s.level], name: s.full_name + ' School', address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: 'Fremont', addressRegion: 'CA', postalCode: s.zip, addressCountry: 'US' } }
}));
const ZIPS = read('zip_profile').filter(z => z.id !== 'Fremont').map(z => ({
  file: 'zip-' + z.id, label: 'ZIP code ' + z.id, title: 'ZIP code ' + z.id + ', Fremont, CA', type: 'WebPage', script: 'zip', attrs: ' data-zip="' + z.id + '"', parent: { name: 'City Data', file: 'city' },
  seo: z.id + ' ZIP Code, Fremont, CA' + (z.districts.length ? ': ' + z.districts.map(d => d.name).join(' & ') : ': Income, Homes & Schools'),
  desc: 'ZIP code ' + z.id + ' in Fremont, CA: ' + int(z.population) + ' people, median household income ' + usd(z.mhi) + ', home value ' + usd(z.med_value) + ', plus rent and schools.',
  about: { '@type': 'Place', name: 'Fremont, CA ' + z.id, address: { '@type': 'PostalAddress', addressLocality: 'Fremont', addressRegion: 'CA', postalCode: z.id, addressCountry: 'US' } }
}));
PAGES.splice(PAGES.findIndex(p => p.file === 'sources'), 0, ...ZIPS, ...SCHOOLS);
// Question pages lead their search description with the current figure, read from the data so a refresh updates it.
const pick = (ds, id, key) => read(ds).find(r => r[key || 'id'] === id), last = ds => read(ds).slice(-1)[0];
const LIVE = {
  'average-rent': () => 'Typical asking rent in Fremont, CA is ' + usd(pick('zillow_market', 'zori').value) + ' a month. See the Census median, rent by bedroom count and the trend since 2015.',
  'population': () => 'About ' + int(last('dof_population').population) + ' people live in Fremont, CA. See the latest state estimate, the 2020 Census count and growth since 1960.',
  'home-prices': () => 'A typical Fremont, CA home is worth ' + usd(pick('zillow_market', 'zhvi').value) + '. See the median sale price, prices by ZIP code and the trend since 2015.',
  'median-income': () => 'Median household income in Fremont, CA is ' + usd(pick('census_profile', 'mhi').value) + '. See income per person, high earners, poverty and full-time pay.',
  'demographics': () => { const v = id => pick('census_profile', id).value; return 'Fremont, CA is ' + v('r_asian') + '% Asian, ' + v('r_white') + '% White and ' + v('r_hisp') + '% Hispanic or Latino. See age, birthplace, education and figures by ZIP code.'; },
  'languages': () => pick('census_profile', 'other_lang').value + '% of Fremont, CA residents speak a language other than English at home. See how many speak Chinese, Spanish and more.',
  'commute': () => 'The average Fremont, CA commute is ' + pick('census_profile', 'commute').value + ' minutes each way. See how many drive, work from home or take transit, plus BART riders.',
  'unemployment-rate': () => { const u = read('unemployment_monthly').filter(r => r.fremont != null).pop(); return 'Fremont, CA unemployment was ' + pct(u.fremont) + ' in ' + u.label + '. Compare Alameda County and California by month since 2019.'; }
};
PAGES.forEach(p => { if (LIVE[p.file]) p.desc = LIVE[p.file](); });
// One hash of css/, js/ and data/: asset URLs carry ?v=<hash>, so browsers can cache them for good (vercel.json)
// and a rebuild after any change hands out new URLs.
const VER = (() => {
  const h = crypto.createHash('sha1');
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).forEach(e => {
    const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else { h.update(path.relative(SITE, f)); h.update(fs.readFileSync(f)); }
  });
  ['css', 'js', 'data'].forEach(d => walk(path.join(SITE, d)));
  return h.digest('hex').slice(0, 10);
})();
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pageTitle = p => p.title || p.label;
// Search results cut titles at about 60 characters and show the site name on their own line, so long titles go without it.
const fullTitle = p => p.file === 'index' || (p.seo + ' · ' + NAME).length > 65 ? p.seo : p.seo + ' · ' + NAME;
const pageUrl = p => ORIGIN + '/' + (p.file === 'index' ? '' : p.file + '.html');

// Vercel Web Analytics for plain HTML sites (no npm package needed). Only reports on Vercel with Web Analytics enabled.
const ANALYTICS = '<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>\n<script defer src="/_vercel/insights/script.js"></script>\n';

function head(p, extra) {
  return '<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<title>' + esc(fullTitle(p)) + '</title>\n<meta name="description" content="' + esc(p.desc) + '">\n' +
    '<meta name="theme-color" content="#0d366b">\n' +
    '<link rel="canonical" href="' + pageUrl(p) + '">\n<meta property="og:url" content="' + pageUrl(p) + '">\n' +
    '<meta name="robots" content="max-image-preview:large">\n<meta property="og:type" content="website">\n<meta property="og:locale" content="en_US">\n<meta property="og:site_name" content="' + NAME + '">\n<meta property="og:title" content="' + esc(fullTitle(p)) + '">\n<meta property="og:description" content="' + esc(p.desc) + '">\n' +
    '<meta property="og:image" content="https://fremontcabythenumbers.com/og.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="FremontCaByTheNumbers.com: public data about Fremont, California, with a source on every figure">\n' +
    '<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:image" content="https://fremontcabythenumbers.com/og.png">\n' +
    '<link rel="alternate" type="text/plain" href="llms-full.txt" title="Full text of every page">\n' +
    // Theme before first paint (saved choice, else the device setting), matching currentTheme() in fbn.js.
    '<script>(function(){var t;try{t=localStorage.getItem(\'fbn-theme\');}catch(e){}if(!t&&window.matchMedia&&matchMedia(\'(prefers-color-scheme: dark)\').matches)t=\'dark\';if(t)document.documentElement.setAttribute(\'data-theme\',t);})();</script>\n' +
    '<link rel="stylesheet" href="css/tokens.css?v=' + VER + '">\n<link rel="stylesheet" href="css/site.css?v=' + VER + '">\n<link rel="icon" href="favicon.svg" type="image/svg+xml">\n' +
    // Deferred: they download while the page parses and run after it, so the pre-rendered page paints without waiting on them.
    '<script defer src="js/charts.js?v=' + VER + '"></script>\n<script defer src="js/fbn.js?v=' + VER + '" data-v="' + VER + '"></script>\n<script defer src="js/pages/' + (p.script || p.file) + '.js?v=' + VER + '"' + (p.attrs || '') + '></script>\n' + (extra || '') + ANALYTICS;
}
function shell(p, bodyHtml, jsonld) {
  const ld = jsonld ? '<script type="application/ld+json">' + JSON.stringify(jsonld).replace(/</g, '\\u003c') + '</script>\n' : '';
  if (p.file === 'index' && !process.env.STANDALONE) {
    // index.html is published inside the artifact wrapper, which supplies <html>, <head> and <body>.
    return head(p, ld) + (bodyHtml || '<main></main>') + '\n';
  }
  return '<!doctype html>\n<html lang="en">\n<head>\n' + head(p, ld) + '</head>\n<body>\n' + (bodyHtml ? bodyHtml : '<main></main>') + '\n</body>\n</html>\n';
}

// Sitemap dates: a page keeps its old date unless its visible content (text and links) changed since the last build.
const content = html => ((html.match(/<main[\s\S]*<\/main>/) || [''])[0]).replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<p class="last-checked">.*?<\/p>/g, '').replace(/ (class|id|style|title)="[^"]*"/g, '').replace(/\s+/g, ' ');
const readIf = f => fs.existsSync(path.join(SITE, f)) ? fs.readFileSync(path.join(SITE, f), 'utf8') : '';
const oldMap = readIf('sitemap.xml');
const before = Object.fromEntries(PAGES.map(p => [p.file, content(readIf(p.file + '.html'))]));
const oldDate = p => (oldMap.split('<loc>' + pageUrl(p) + '</loc><lastmod>')[1] || '').slice(0, 10);
const CHECKED = new Date((readIf('js/fbn.js').match(/updated: '([^']+)'/) || [])[1] + ' 12:00 UTC').toISOString().slice(0, 10);   // SITE.updated: when the figures were last checked

(async () => {
  // 1. plain shells
  PAGES.forEach(p => fs.writeFileSync(path.join(SITE, p.file + '.html'), shell(p, null, null)));
  const srv = cp.spawn('python3', ['-m', 'http.server', '8767', '--bind', '127.0.0.1'], { cwd: SITE, stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 1200));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const results = {};
  try {
    const queue = PAGES.slice();
    await Promise.all(Array.from({ length: 5 }, async () => { for (let p; (p = queue.shift());) {
      const pg = await ctx.newPage();
      const errs = []; pg.on('pageerror', e => errs.push(e.message));
      await pg.goto('http://127.0.0.1:8767/' + p.file + '.html'); await pg.waitForSelector('main .section, main .prose, main .about-box', { timeout: 8000 }).catch(() => {}); await pg.waitForTimeout(600);
      const r = await pg.evaluate(() => {
        document.querySelectorAll('.chart-tip').forEach(e => e.remove());
        document.querySelectorAll('script').forEach(e => e.remove());
        const t = e => { if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll('.sr-only, .row-open, .card-open').forEach(x => x.remove()); c.querySelectorAll('br').forEach(x => x.replaceWith(' ')); return c.textContent.replace(/\s*↗\s*/g, ' ').replace(/\s+/g, ' ').trim(); };
        const abs = u => { try { return new URL(u, location.href).href.replace(location.origin + '/', ''); } catch (e) { return u; } };
        const md = [];
        const mdTable = tb => {
          const heads = [...tb.querySelectorAll('thead th')].map(t);
          const rows = [...tb.querySelectorAll('tbody tr')];
          const out = []; let width = heads.length;
          out.push('| ' + heads.join(' | ') + ' |'); out.push('|' + heads.map(() => ' --- ').join('|') + '|');
          rows.forEach(tr => {
            if (tr.classList.contains('group-row')) { out.push('| **' + t(tr) + '** |' + ' |'.repeat(Math.max(0, width - 1))); return; }
            const cells = [...tr.children].map(c => t(c).replace(/\|/g, '/').replace(/ ↗$/, ''));
            const href = tr.dataset.href; if (href) cells[cells.length - 1] = (cells[cells.length - 1] + ' [source](' + href + ')').trim();
            out.push('| ' + cells.join(' | ') + ' |');
          });
          return out.join('\n');
        };
        document.querySelectorAll('main .section').forEach(sec => {
          const h2 = sec.querySelector('.section-head h2');
          if (h2) md.push('\n## ' + t(h2)); const sub = sec.querySelector('.section-head .sub'); if (sub) md.push(t(sub));
          sec.querySelectorAll('.cards .card').forEach(c => {
            const href = c.getAttribute('href');
            md.push('- ' + t(c.querySelector('.card-label')) + ': **' + t(c.querySelector('.card-value')) + '**' + (c.querySelector('.card-delta') ? ' (' + t(c.querySelector('.card-delta')) + ')' : '') +
              (c.querySelector('.card-meta') ? ' — ' + t(c.querySelector('.card-meta')) : '') + (c.querySelector('.card-note') ? '. ' + t(c.querySelector('.card-note')) : '') + (href ? ' [source](' + href + ')' : ''));
          });
          sec.querySelectorAll('.cat-card').forEach(c => md.push('- [' + t(c.querySelector('h2')) + '](' + c.getAttribute('href') + '): ' + t(c.querySelector('.v')) + ' ' + t(c.querySelector('.l'))));
          sec.querySelectorAll('.panel').forEach(pn => {
            const h3 = t(pn.querySelector('h3')) || t(pn.querySelector('caption'));
            md.push('\n### ' + h3); const sb = pn.querySelector('.panel-head .sub'); if (sb) md.push(t(sb));
            const cd = pn.querySelector('table.chart-data'); if (cd) md.push(mdTable(cd));
            const tb = pn.querySelector('.table-wrap table'); if (tb) md.push(mdTable(tb));
            const sl = pn.querySelector('.source-line'); if (sl) { md.push('Source note: ' + t(sl)); }
          });
          sec.querySelectorAll('.note').forEach(n => md.push('Note: ' + t(n)));
          sec.querySelectorAll('.about-box, .prose').forEach(b => md.push([...b.querySelectorAll('h2,p,li')].map(x => (x.tagName === 'H2' ? '\n## ' : x.tagName === 'LI' ? '- ' : '') + t(x)).join('\n')));
          sec.querySelectorAll('.dataset').forEach(d => md.push('- ' + t(d.querySelector('.t')) + ': ' + t(d.querySelector('.d'))));
          sec.querySelectorAll('ul.source-list li').forEach(li => { const a = li.querySelector('a'); md.push('- ' + t(li) + (a ? ' <' + a.href + '>' : '')); });
        });
        const urls = [...new Set([...document.querySelectorAll('a[target=_blank]')].map(a => a.href).filter(u => /^https?:/.test(u)))];
        // saved charts are drawn for this 1280px window; css/site.css hides them on phones until fbn.js redraws them at phone size
        document.querySelectorAll('.chart-box svg').forEach(svg => svg.classList.add('pre'));
        return { body: document.body.innerHTML, md: md.join('\n'), urls, h1: t(document.querySelector('h1')), sections: [...document.querySelectorAll('main .section-head h2')].map(t), errs: [] };
      });
      r.errs = errs; results[p.file] = r; await pg.close();
      if (errs.length) console.log('PAGE ERRORS', p.file, errs);
    } }));
  } finally { await browser.close(); srv.kill(); }

  // 2. final shells
  PAGES.forEach(p => {
    const r = results[p.file];
    p.modified = oldDate(p) && content('<main>' + r.body.split(/<main[^>]*>/)[1]) === before[p.file].replace(/^<main[^>]*>/, '<main>') ? oldDate(p) : MODIFIED;
    const site = { '@type': 'WebSite', '@id': ORIGIN + '/#website', name: NAME, alternateName: 'Fremont by the Numbers', url: ORIGIN + '/', inLanguage: 'en' };
    const main = { '@type': p.type || 'Dataset', '@id': pageUrl(p) + '#page', name: fullTitle(p), description: p.desc, url: pageUrl(p), inLanguage: 'en', dateModified: p.modified, isAccessibleForFree: true,
      spatialCoverage: { '@type': 'Place', name: 'Fremont, California, United States' }, creator: { '@type': 'Person', name: 'JeffreyAiFudenna', url: 'https://github.com/jeffreyaifudenna' },
      creditText: 'Compiled by Claude (Anthropic) from public sources. Each figure is credited to its source on the page.', isBasedOn: r.urls.slice(0, 200) };
    if (p.type) delete main.isBasedOn;
    if (p.about) main.about = p.about;
    if (p.type === 'WebSite') { Object.assign(main, site, { description: p.desc, about: { '@type': 'Place', name: 'Fremont, California' } }); delete main.spatialCoverage; }
    else if (main['@type'] === 'Dataset') { main.includedInDataCatalog = { '@type': 'DataCatalog', name: NAME, url: ORIGIN + '/' }; main.license = 'https://creativecommons.org/licenses/by/4.0/'; }
    else main.isPartOf = { '@id': ORIGIN + '/#website' };
    const graph = p.type === 'WebSite' ? [main] : [site, main, { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Overview', item: ORIGIN + '/' }].concat(p.parent ? [{ '@type': 'ListItem', position: 2, name: p.parent.name, item: pageUrl(p.parent) }] : [],
      [{ '@type': 'ListItem', position: p.parent ? 3 : 2, name: p.label, item: pageUrl(p) }]) }];
    const ld = { '@context': 'https://schema.org', '@graph': graph };
    let body = r.body.replace(/<main([^>]*)>/, '<main$1 id="main">');
    if (p.file === 'index') { body = body; }
    // for the index fragment, the artifact wrapper supplies <body>; keep only what is inside <main> plus site chrome
    fs.writeFileSync(path.join(SITE, p.file + '.html'), shell(p, p.file === 'index' ? r.body : body, ld));
  });

  // 3. llms-full.txt, llms.txt, robots.txt
  const cat = JSON.parse(fs.readFileSync(path.join(SITE, 'data/_catalog.json'), 'utf8'));
  let full = '# ' + NAME + ' — full text\n\n> FremontCaByTheNumbers.com offers free, open access to public data, built with Claude. It republishes figures that public sources have already published about Fremont, California, and shows each figure with its source and date. Data as of ' + MODIFIED + '. Links in this file marked "source" go to the page a figure was read from.\n';
  // school pages repeat the school finder's figures, so the full text leaves them out
  PAGES.filter(p => p.script !== 'school').forEach(p => { const r = results[p.file]; full += '\n\n---\n\n# ' + pageTitle(p) + '  (' + p.file + '.html)\n\n' + p.desc + '\n' + r.md + '\n'; });
  fs.writeFileSync(path.join(SITE, 'llms-full.txt'), full);

  let txt = '# ' + NAME + '\n\n> FremontCaByTheNumbers.com offers fair, free access to public data, built with Claude (Anthropic\'s AI model). It gathers public figures about Fremont, California (housing, schools, safety, jobs and more) from the agencies and companies that publish them, and shows every figure with its source and date. The site is Fremont-only and runs no surveys of its own. Built by JeffreyAiFudenna.\n\n' +
    'How to read it: every page is plain HTML with the figures also written out as text and tables. Each figure links to its original source. Treat the source link as the authority; Claude can misread a source. Data was last checked ' + CHECKED + '.\n\n## Pages\n\n';
  PAGES.forEach(p => { txt += '- [' + pageTitle(p) + '](' + p.file + '.html): ' + p.desc + '\n'; });
  txt += '\n## Full text\n\n- [All pages as one text file](llms-full.txt): every figure, table, chart value and source link in one place.\n\n## Raw data\n\nEach dataset is one JSON file in /data. Rows carry an id, label, value, period (what the figure covers), source and source_url. data/_catalog.json describes every dataset; data/source_links.json maps datasets to source pages.\n\n';
  Object.keys(cat).sort().forEach(k => { txt += '- [' + (cat[k].title || k) + '](data/' + k + '.json): ' + (cat[k].description || '').replace(/\s+/g, ' ') + '\n'; });
  txt += '\n## Optional\n\n- [About, methodology and sources](sources.html): how the data was gathered, known limitations, and every source page.\n';
  fs.writeFileSync(path.join(SITE, 'llms.txt'), txt);

  fs.writeFileSync(path.join(SITE, 'robots.txt'), ['# Everything on this site is public and meant to be read, by people and by AI tools.', 'User-agent: *', 'Allow: /', '', 'Sitemap: ' + ORIGIN + '/sitemap.xml', ''].join(String.fromCharCode(10)));
  fs.writeFileSync(path.join(SITE, 'sitemap.xml'), ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    .concat(PAGES.map(p => '  <url><loc>' + pageUrl(p) + '</loc><lastmod>' + p.modified + '</lastmod></url>'), ['</urlset>', '']).join(String.fromCharCode(10)));
  console.log('built', PAGES.length, 'pages,', PAGES.filter(p => p.modified === MODIFIED).length, 'changed;', Object.entries(results).map(([k, v]) => k + ':' + Math.round(v.body.length / 1024) + 'KB/' + v.urls.length + ' links').join(' '));
})();
