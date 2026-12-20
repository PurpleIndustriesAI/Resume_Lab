import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createResumeLabServer } from '../scripts/serve.mjs';

test('the loopback server exposes all browser modules without exposing unlisted files', async (t) => {
  const server = createResumeLabServer();
  const started = once(server, 'listening');
  server.listen(0, '127.0.0.1');
  await started;
  t.after(() => new Promise((done) => server.close(done)));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const seen = new Set();
  async function inspect(url) {
    assert.equal(url.origin, origin);
    if (seen.has(url.pathname)) return;
    seen.add(url.pathname);
    const res = await fetch(url);
    assert.equal(res.status, 200, url.pathname);
    assert.match(res.headers.get('content-security-policy'), /connect-src 'none'/);
    const text = await res.text();
    if (url.pathname.endsWith('.mjs')) assert.match(res.headers.get('content-type'), /^text\/javascript/);
    const links = [...text.matchAll(/(?:\bsrc=|\bfrom\s+)['"]([^'"]+\.mjs)['"]/g)];
    for (const match of links) await inspect(new URL(match[1], url));
  }
  await inspect(new URL('/', origin));
  await inspect(new URL('/design-catalog.html', origin));
  assert.ok(seen.has('/humanizer.mjs'));
  for (const route of ['/package.json', '/.git/config', '/_headers', '/unknown.mjs']) {
    const unmatched = await fetch(origin + route);
    assert.equal(unmatched.status, 404, route);
    await unmatched.text();
  }
});
