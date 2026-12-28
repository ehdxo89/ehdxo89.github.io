import { readFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';

const publicAssets = new Set([
  '.nojekyll',
  'assets/favicon.svg',
  'assets/context-mode-cases.mp4',
  'assets/reading-route-video.mp4',
  'assets/favicon-monochrome.svg',
  'assets/blog.css',
  'assets/style.css',
  'assets/demo.js',
  'assets/leonida/mobile-map.webp',
  'assets/leonida/mobile-list.webp',
  'assets/leonida/desktop.webp',
  'assets/pxpad/icon-concept.png',
  'assets/pxpad/app-icon.png',
  'assets/pxpad/pxpad-mouse-move.mp4',
  'assets/pxpad/Controllercons-OFL-1.1.txt',
  ...[
    '01-play-playstation-dark', '02-play-xbox-dark', '03-mapping-xbox-dark',
    '04-mouse-dark', '06-settings-dark', '07-play-playstation-light',
    '11-mapping-playstation-dark',
  ].map(name => `assets/pxpad/screenshots/${name}.png`),
]);

const astroReference = /\/_astro\/([\w.-]+\.[\w-]{6,}\.(?:css|js|webp))(?=[\s"'])/g;

const generated = [
  /^(?:index\.html|cases\/index\.html|404\.html|deployment\.json|rss\.xml|robots\.txt|sitemap\.xml|(?:projects|studies)(?:\/[a-z0-9-]+)?\/index\.html)$/,
  /^pagefind\/(?:pagefind(?:-highlight|-worker|-ui|-component-ui|-modular-ui)?\.js|pagefind(?:-ui|-component-ui|-modular-ui)\.css|pagefind-entry\.json|wasm\.[a-z]+\.pagefind|pagefind\.ko_[a-f0-9]+\.pf_meta)$/,
  /^pagefind\/(?:fragment\/ko_[a-f0-9]+\.pf_fragment|index\/ko_[a-f0-9]+\.pf_index)$/,
];

const rules = [
  ['secret', /\b(?:DEVLOG_SYNTHETIC_SECRET_[A-Za-z0-9_]+|AKIA[A-Z0-9]{16}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|xox[baprs]-[A-Za-z0-9-]{10,})\b|-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
  ['local-path', /(?:file:\/\/|(?:^|[^\w/])\/(?:Users|home|private\/tmp)\/[^\s<>"'/]+|\b[A-Z]:[\\/]+Users[\\/]+)/i],
  ['draft', /DRAFT_EXAMPLE_NOT_PUBLISHED|\bwriting-template(?:\/index\.html|\/|\.md)/i],
  ['source-map', /(?:\/\/|\/\*)[#@]\s*sourceMappingURL\s*=/],
];

function inspectDirectory(root, directory, findings, astroAssets, generatedAssets) {
  for (const entry of readdirSync(join(root, directory), { withFileTypes: true })) {
    const path = directory ? `${directory}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      inspectDirectory(root, path, findings, astroAssets, generatedAssets);
      continue;
    }

    const nameRules = rules.filter(([, pattern]) => pattern.test(path));
    const label = nameRules.length ? '[redacted filename]' : JSON.stringify(path);
    for (const [rule] of nameRules) findings.push(`${rule}: ${label}`);
    if (!entry.isFile()) {
      findings.push(`unexpected-asset: ${label}`);
      continue;
    }
    if (/\.map$/i.test(path)) {
      findings.push(`source-map: ${label}`);
    } else if (/^_astro\/[\w.-]+\.(?:css|js|webp)$/.test(path)) {
      generatedAssets.push({ path, label });
    } else if (!publicAssets.has(path) && !generated.some(pattern => pattern.test(path))) {
      findings.push(`unexpected-asset: ${label}`);
    }

    const compressed = path.startsWith('pagefind/') && /\.(?:pf_fragment|pf_index|pf_meta)$/.test(path);
    if (!compressed && !/\.(?:html|xml|json|js|css|svg|txt)$/i.test(path)) continue;
    const bytes = readFileSync(join(root, path));
    let content;
    try {
      content = (compressed ? gunzipSync(bytes) : bytes).toString('utf8');
    } catch {
      findings.push(`invalid-pagefind-asset: ${label}`);
      continue;
    }
    if (path.endsWith('.html')) {
      for (const [, file] of content.matchAll(astroReference)) astroAssets.add(`_astro/${file}`);
    }
    for (const [rule, pattern] of rules) {
      if (pattern.test(content)) findings.push(`${rule}: ${label}`);
    }
  }
}

try {
  const findings = [];
  const root = resolve(process.argv[2] ?? 'dist');
  const astroAssets = new Set();
  const generatedAssets = [];
  inspectDirectory(root, '', findings, astroAssets, generatedAssets);
  for (const { path, label } of generatedAssets) {
    if (!astroAssets.has(path)) findings.push(`unexpected-asset: ${label}`);
  }
  if (findings.length) {
    console.error(findings.join('\n'));
    process.exitCode = 1;
  } else {
    console.log('Public build audit passed.');
  }
} catch (error) {
  console.error(`Could not read public build (${error.code ?? 'unknown error'}).`);
  process.exitCode = 1;
}
