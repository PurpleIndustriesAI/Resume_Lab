import test from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MANIFEST, runArgv } from '../cli_anything/resume_lab/cli.mjs';
import { dispatchExpedient } from '../integration/expedient-bridge.mjs';
import { jsBatchPhraseHits, jsCountProtectedTerms, jsNormalizeTerm, rustStatus } from '../integration/rust-bridge.mjs';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));

test('CLI-Anything describe and status report clean local configuration', () => {
  const desc = runArgv(['describe']);
  assert.equal(desc.code, 0);
  assert.equal(desc.payload.name, MANIFEST.name);
  assert.equal(desc.payload.license, 'MIT');

  const st = runArgv(['status']);
  assert.equal(st.code, 0);
  assert.equal(st.payload.ok, true);
  assert.equal(st.payload.contracts.humanizer.externalTurnitoutSaaSDisabled, true);
});

test('CLI-Anything propose, humanize-preview, map, generate, and evaluate run offline', () => {
  const prop = runArgv(['propose', '--text', 'Built deterministic automation tools.']);
  assert.equal(prop.code, 0);
  assert.equal(prop.payload.envelope.sideEffects, false);

  const hum = runArgv(['humanize-preview', '--text', 'Reviewed logs on a daily basis.', '--protect', 'logs']);
  assert.equal(hum.code, 0);
  assert.equal(hum.payload.envelope.status, 'OK');

  const jobFile = join(ROOT, 'examples', 'job.json');
  const profileFile = join(ROOT, 'examples', 'profile.json');
  const mapped = runArgv(['map', '--job', jobFile, '--profile', profileFile]);
  assert.equal(mapped.code, 0);
  const generated = runArgv(['generate', '--job', jobFile, '--profile', profileFile]);
  assert.equal(generated.code, 0);
  const evaluated = runArgv(['evaluate', '--job', jobFile, '--profile', profileFile]);
  assert.equal(evaluated.code, 0);
});

test('Expedient bridge describe and Rust bridge status work cleanly', () => {
  const res = dispatchExpedient({ version: 1, requestId: 't1', operation: 'describe' });
  assert.equal(res.status, 'OK');
  assert.equal(res.result.name, 'violet-relay-resume-lab');
  assert.equal(jsNormalizeTerm('  C++ & AWS! '), 'c++ aws');
  assert.deepEqual(jsBatchPhraseHits('Built Python and AWS.', ['AWS', 'Go', 'Python']), ['AWS', 'Python']);
  assert.deepEqual(jsCountProtectedTerms('Python and python', ['Python', 'python']), [1, 1]);
  const rs = rustStatus();
  assert.equal(rs.fallback, 'pure_js');
});

test('Source distribution version matches CLI, bridge and rendered app label', () => {
  const v = JSON.parse(readFileSync(join(ROOT,'package.json'),'utf8')).version;
  assert.equal(runArgv(['describe']).payload.version, v);
  assert.equal(runArgv(['status']).payload.version, v);
  assert.equal(dispatchExpedient({version:1,operation:'describe'}).result.version,v);
  assert.ok(readFileSync(join(ROOT,'public/index.html'),'utf8').includes('>Resume Lab ' + v + '</span>'));
});
