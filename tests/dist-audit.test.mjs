import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const script = fileURLToPath(new URL('../scripts/dist-audit.mjs', import.meta.url));
const token = 'DEVLOG_SYNTHETIC_SECRET_TEST_ONLY';
const pathSample = ['/', 'Users', 'fixture', 'private.md'].join('/').slice(1);
const draft = 'DRAFT_EXAMPLE_NOT_PUBLISHED';

const cases = [
  ['secret', 'assets/demo.js', `const token = "${token}";`, token],
  ['secret', `assets/${token}.txt`, '', token],
  ['local-path', 'rss.xml', pathSample, pathSample],
  ['local-path', 'assets/style.css', String.raw`C:\\Users\\fixture\\private.md`],
  ['draft', 'studies/writing-template/index.html', '<article>Draft</article>'],
  ['draft', 'pagefind/fragment/ko_1234567.pf_fragment', gzipSync(draft), draft],
  ['source-map', 'assets/demo.js.map', '{}'],
  ['source-map', 'assets/demo.js', '//# sourceMappingURL=data:application/json;base64,e30='],
  ['unexpected-asset', 'assets/copied-screenshot.png', 'fixture'],
  ['unexpected-asset', '_astro/orphan.ABCDEFGH.webp', 'fixture'],
  ['invalid-pagefind-asset', 'pagefind/fragment/ko_1234567.pf_fragment', 'invalid gzip'],
];

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'dist-audit-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  function write(path, content) {
    const target = join(root, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  write('index.html', '<link href="/_astro/Layout.ABCDEFGH.css"><code>draft: true</code>');
  write('_astro/Layout.ABCDEFGH.css', 'body { color: black; }');
  return { write, run: () => spawnSync(process.execPath, [script, root], { encoding: 'utf8' }) };
}

test('audit accepts referenced assets and public documentation about drafts', t => {
  const { run } = fixture(t);
  const result = run();
  assert.equal(result.status, 0, result.stderr);
});

for (const [rule, path, content, redacted] of cases) {
  test(`audit rejects ${rule} in ${redacted && path.includes(redacted) ? 'a filename' : path}`, t => {
    const { write, run } = fixture(t);
    write(path, content);
    const result = run();
    assert.equal(result.status, 1);
    assert.ok(result.stderr.includes(`${rule}:`), result.stderr);
    if (redacted) assert.ok(!result.stderr.includes(redacted));
  });
}
