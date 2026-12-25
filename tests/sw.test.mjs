import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// sw.js's cache name is a hash of every precached file, so a stale sw.js means
// returning users would keep the old cached copy of whatever changed.
test('sw.js is up to date with the files it precaches', () => {
  execFileSync(process.execPath, ['tools/generate-sw.mjs', '--check'], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    stdio: 'pipe',
  });
});

test('an update never reloads a page that can do it by itself', () => {
  const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
  assert.match(read('sw.js'), /tell\(c\)\.then\(ok => ok \|\| c\.navigate\(c\.url\)\)/);
  assert.match(read('js/main.js'), /e\.data !== 'version-nueva'/);
  assert.match(read('js/router.js'), /if \(reloadPending\) \{\s*location\.reload\(\);/);
});
