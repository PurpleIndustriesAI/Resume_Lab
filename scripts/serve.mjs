import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = new URL('../public/', import.meta.url);
const files = {
  '/': 'index.html',
  '/index.html': 'index.html',
  '/style.css': 'style.css',
  '/app.mjs': 'app.mjs',
  '/engine.mjs': 'engine.mjs',
  '/humanizer.mjs': 'humanizer.mjs',
  '/robots.txt': 'robots.txt',
  '/intake.mjs': 'intake.mjs',
  '/intake-ui.mjs': 'intake-ui.mjs',
  '/interview.mjs': 'interview.mjs',
  '/export.mjs': 'export.mjs',
  '/design-catalog.html': 'design-catalog.html',
  '/design-catalog.css': 'design-catalog.css',
  '/design-catalog.mjs': 'design-catalog.mjs',
  '/design-studio.mjs': 'design-studio.mjs',
  '/studio-ui.mjs': 'studio-ui.mjs',
  '/locale-policy.mjs': 'locale-policy.mjs',
  '/iteration.mjs': 'iteration.mjs',
  '/final-review.mjs': 'final-review.mjs',
};
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

export function createResumeLabServer() {
  return http.createServer((req, res) => {
    for (const line of fs.readFileSync(new URL('_headers', root), 'utf8').split('\n').slice(1)) {
      const separator = line.indexOf(':');
      if (separator > 0) res.setHeader(line.slice(0, separator).trim(), line.slice(separator + 1).trim());
    }
    const file = Object.hasOwn(files, req.url) ? files[req.url] : null;
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405);
      return res.end();
    }
    if (!file) {
      res.writeHead(404);
      return res.end('Not found');
    }
    res.setHeader('Content-Type', types[path.extname(file)]);
    return res.end(req.method === 'HEAD' ? undefined : fs.readFileSync(new URL(file, root)));
  });
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  createResumeLabServer().listen(8787, '127.0.0.1', () => console.log('Resume Lab: http://127.0.0.1:8787'));
}
