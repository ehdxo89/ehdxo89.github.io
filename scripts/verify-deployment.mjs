import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const files = {
  '/': 'index.html',
  '/studies/': 'studies/index.html',
  '/rss.xml': 'rss.xml',
  '/pagefind/pagefind.js': 'pagefind/pagefind.js',
  '/pagefind/pagefind-entry.json': 'pagefind/pagefind-entry.json',
};
const manifestPath = '/deployment.json';

function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function responseBytes(base, path, sha) {
  const url = new URL(path, base);
  url.searchParams.set('deploy', sha);
  const response = await fetch(url, {
    headers: { 'Cache-Control': 'no-cache' },
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
  });
  if (response.status !== 200) throw new Error(`${path}: HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

async function writeManifest(sha) {
  const hashes = await Promise.all(Object.entries(files).map(async ([path, file]) =>
    [path, digest(await readFile(`dist/${file}`))]));
  await writeFile(`dist${manifestPath}`, JSON.stringify({ sha, files: Object.fromEntries(hashes) }) + '\n');
}

async function verifyPublic(base, sha, expectedPath) {
  const bytes = await responseBytes(base, manifestPath, sha);
  const manifest = JSON.parse(bytes);
  if (manifest.sha !== sha) throw new Error(`Expected ${sha}, received ${manifest.sha}`);
  if (expectedPath && !bytes.equals(await readFile(expectedPath))) {
    throw new Error('Public manifest differs from the uploaded artifact');
  }
  await Promise.all(Object.keys(files).map(async path => {
    if (digest(await responseBytes(base, path, sha)) !== manifest.files?.[path]) {
      throw new Error(`${path}: response differs from the deployment manifest`);
    }
  }));
  console.log(`Verified ${sha} at ${base}: ${Object.keys(files).join(', ')}`);
}

try {
  const [mode, sha, base, expectedPath] = process.argv.slice(2);
  if (!/^[a-f0-9]{40}$/.test(sha ?? '')) throw new Error('Expected a full commit SHA');
  if (mode === 'write') {
    await writeManifest(sha);
  } else if (mode === 'verify' && base) {
    await verifyPublic(base, sha, expectedPath);
  } else {
    throw new Error('Usage: node scripts/verify-deployment.mjs write SHA | verify SHA URL [artifact-manifest]');
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
