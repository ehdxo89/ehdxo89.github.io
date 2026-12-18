import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {gunzipSync} from 'node:zlib';
const root=new URL('../dist/',import.meta.url).pathname;
const walk=p=>readdirSync(p,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(join(p,e.name)):[join(p,e.name)]);
const html=walk(root).filter(p=>p.endsWith('.html'));
test('public routes and draft exclusion',()=>{
 for(const route of ['index.html','studies/index.html','projects/index.html','projects/slack-codex/index.html','studies/slack-codex-workflow/index.html','studies/static-site-and-api/index.html','studies/automation-before-schedule/index.html','studies/ui-request-to-checklist/index.html','rss.xml','404.html']) assert.ok(existsSync(join(root,route)),route);
 assert.ok(!existsSync(join(root,'studies/writing-template/index.html')));
 for(const file of walk(root)) if(/\.(html|xml)$/.test(file)) assert.ok(!readFileSync(file,'utf8').includes('DRAFT_EXAMPLE_NOT_PUBLISHED'),file);
});
test('every local page link, asset and fragment resolves',()=>{
 for(const file of html){
 const text=readFileSync(file,'utf8');
 for(const match of text.matchAll(/(?:href|src)="([^"]+)"/g)){
 const url=new URL(match[1],'https://example.test/'+file.slice(root.length));
 if(url.origin!=='https://example.test') continue;
 const target=join(root,decodeURIComponent(url.pathname),url.pathname.endsWith('/')?'index.html':'');
 assert.ok(existsSync(target),file+' -> '+url.pathname);
 if(url.hash) assert.ok(readFileSync(target,'utf8').includes('id="'+decodeURIComponent(url.hash.slice(1))+'"'),url.href);
 }
 }
});
test('public metadata and RSS',()=>{
 for(const file of html){const text=readFileSync(file,'utf8'); assert.match(text,/<html lang="ko"/);assert.equal((text.match(/<h1[ >]/g)||[]).length,1);assert.match(text,/<meta name="description" content="[^"]+"/);assert.ok(!text.includes('/Users/'));}
 const rss=readFileSync(join(root,'rss.xml'),'utf8');const routes=html.filter(p=>p.includes('/studies/')&&!p.endsWith('/studies/index.html'));assert.equal((rss.match(/<item>/g)||[]).length,routes.length);for(const route of routes) assert.ok(rss.includes('https://ehdxo89.github.io/'+route.slice(root.length).replace(/index\.html$/, '')),route);assert.ok(!rss.includes('writing-template'));
});

test('monochrome icon and browser theme metadata on every page',()=>{
 for(const file of html){const text=readFileSync(file,'utf8');assert.match(text,/rel="icon" href="\/assets\/favicon-monochrome\.svg"/);assert.ok(!text.includes('href="/assets/favicon.svg"'));assert.match(text,/name="theme-color" content="#fafafa" media="\(prefers-color-scheme: light\)"/);assert.match(text,/name="theme-color" content="#141414" media="\(prefers-color-scheme: dark\)"/);}
 const svg=readFileSync(join(root,'assets/favicon-monochrome.svg'),'utf8');const colors=[...svg.matchAll(/#[0-9a-f]{6}/gi)].map(x=>x[0]);assert.ok(colors.length>=2);for(const c of colors)assert.ok(c.slice(1,3)===c.slice(3,5)&&c.slice(3,5)===c.slice(5,7),c);
});

test('active CSS uses fingerprinted build assets',()=>{
 for(const file of html){const text=readFileSync(file,'utf8');assert.match(text,/href="\/_astro\/[^"]+\.css"/);assert.ok(!text.includes('href="/assets/style.css"'));assert.ok(!text.includes('href="/assets/blog.css"'));}
});

test('Leonida is listed under Projects and links to the original web app',()=>{
 const projects=readFileSync(join(root,'projects/index.html'),'utf8');
 const landing=readFileSync(join(root,'projects/leonida/index.html'),'utf8');
 const nav=landing.match(/<nav aria-label="주 메뉴">[\s\S]*?<\/nav>/)?.[0];
 assert.match(projects,/href="\/projects\/leonida\/"/);
 assert.match(nav,/href="\/projects\/" aria-current="page"/);
 assert.doesNotMatch(nav,/href="\/projects\/leonida\/"/);
 assert.match(landing,/href="https:\/\/leonida-loot-atlas\.dewy-prawn-0369\.chatgpt\.site\/"/);
 assert.doesNotMatch(landing,/<iframe|fbritoferreira/);
});

test('Pagefind indexes exactly the public study routes', () => {
 const bundle = join(root, 'pagefind');
 const manifest = JSON.parse(readFileSync(join(bundle, 'pagefind-entry.json'), 'utf8'));
 const publicRoutes = html
  .filter(file => file.startsWith(join(root, 'studies') + '/') && file !== join(root, 'studies/index.html'))
  .map(file => '/' + file.slice(root.length).replace(/index\.html$/, ''))
  .sort();
 const fragments = readdirSync(join(bundle, 'fragment')).filter(file => file.endsWith('.pf_fragment'));
 const indexedRoutes = fragments.map(file => {
  const decoded = gunzipSync(readFileSync(join(bundle, 'fragment', file))).toString('utf8');
  assert.ok(!decoded.includes('DRAFT_EXAMPLE_NOT_PUBLISHED'));
  return JSON.parse(decoded.slice(decoded.indexOf('{'))).url;
 }).sort();
 assert.deepEqual(Object.keys(manifest.languages), ['ko']);
 assert.equal(manifest.languages.ko.page_count, publicRoutes.length);
 assert.deepEqual(indexedRoutes, publicRoutes);
 assert.ok(existsSync(join(bundle, 'pagefind.js')));
});

test('home, study index, article routes and RSS agree on published studies', () => {
 const home = readFileSync(join(root, 'index.html'), 'utf8');
 const index = readFileSync(join(root, 'studies/index.html'), 'utf8');
 const rss = readFileSync(join(root, 'rss.xml'), 'utf8');
 const studyLinks = page => [...page.matchAll(/<a class="post-item" href="([^"]+)"/g)].map(match => match[1]);
 const feedLinks = [...rss.matchAll(/<item><title>.*?<\/title><link>(.*?)<\/link>/gs)].map(match => new URL(match[1]).pathname);
 const indexLinks = studyLinks(index);
 assert.deepEqual(indexLinks, feedLinks);
 assert.equal(new Set(indexLinks).size, indexLinks.length);
 for (const link of studyLinks(home)) assert.ok(indexLinks.includes(link), link);
 assert.doesNotMatch(home, /href="\/projects\/leonida\/"/);
 assert.doesNotMatch(home + index, /href="\/studies\/writing-template\/"/);
});

test('PXPad responsive captures keep their original links and emit local variants', () => {
  const page = readFileSync(join(root, 'studies/pxpad/index.html'), 'utf8');
  const captures = [...page.matchAll(/<figure class="study-capture pxpad-capture">([\s\S]*?)<\/figure>/g)];
  assert.equal(captures.length, 3);
  for (const [, figure] of captures) {
    const original = figure.match(/href="(\/assets\/pxpad\/screenshots\/[^"]+\.png)"/)?.[1];
    assert.ok(original && existsSync(join(root, original)));
    const image = figure.match(/<img [^>]+>/)?.[0];
    assert.ok(image);
    assert.match(image, /alt="[^"]+"/);
    assert.match(image, /width="1600"/);
    assert.match(image, /height="1113"/);
    assert.match(image, /loading="lazy"/);
    assert.match(image, /sizes="[^"]+"/);
    assert.match(figure, /<figcaption>[^<]+<\/figcaption>/);
    const candidates = image.match(/srcset="([^"]+)"/)?.[1].split(', ');
    assert.ok(candidates?.length > 1);
    for (const candidate of candidates) {
      const url = candidate.match(/^(\/_astro\/\S+\.webp) \d+w$/)?.[1];
      assert.ok(url && existsSync(join(root, url)), candidate);
    }
  }
});

test('sitemap lists each public page at its canonical URL and robots advertises it', () => {
  const base = 'https://ehdxo89.github.io';
  const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
  const robots = readFileSync(join(root, 'robots.txt'), 'utf8');
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  const expected = html.filter(file => file !== join(root, '404.html')).map(file => {
    const url = new URL('/' + file.slice(root.length).replace(/index\.html$/, ''), base).href;
    const page = readFileSync(file, 'utf8');
    assert.deepEqual([...page.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(([, href]) => href), [url]);
    return url;
  });

  assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.deepEqual(urls.sort(), expected.sort());
  assert.doesNotMatch(sitemap, /writing-template|404\.html/);
  assert.deepEqual(robots.trim().split(/\r?\n/), ['User-agent: *', 'Allow: /', '', `Sitemap: ${base}/sitemap.xml`]);
});

test('study navigation follows series order and keeps related links out of Pagefind', () => {
  const first = 'devlog-astro-public-collections';
  const middle = 'devlog-responsive-study-navigation';
  const last = 'devlog-pagefind-korean-search';
  const route = id => `/studies/${id}/`;
  const study = id => readFileSync(join(root, route(id), 'index.html'), 'utf8');
  const neighbors = id => [...study(id).matchAll(/<a rel="(prev|next)" href="([^"]+)"/g)]
    .map(([, direction, href]) => [direction, href]);
  assert.deepEqual(neighbors(first), [['next', route(middle)]]);
  assert.deepEqual(neighbors(middle), [['prev', route(first)], ['next', route(last)]]);
  assert.deepEqual(neighbors(last), [['prev', route(middle)]]);
  assert.doesNotMatch(study('slack-codex-workflow'), /id="series-heading"|id="related-heading"/);
  assert.match(study(middle), /id="related-heading"[^>]*>관련 글<\/h2>\s*<a href="\/studies\/devlog-mobile-lighthouse\//);
  for (const page of html) {
    assert.doesNotMatch(readFileSync(page, 'utf8'), /href="\/studies\/writing-template\//);
  }
  const bundle = join(root, 'pagefind', 'fragment');
  for (const file of readdirSync(bundle).filter(file => file.endsWith('.pf_fragment'))) {
    const decoded = gunzipSync(readFileSync(join(bundle, file))).toString('utf8');
    const fragment = JSON.parse(decoded.slice(decoded.indexOf('{')));
    assert.ok(!fragment.content.includes('DEVLOG 읽기와 탐색 시리즈'), fragment.url);
  }
});
