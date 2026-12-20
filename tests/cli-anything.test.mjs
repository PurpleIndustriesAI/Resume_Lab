import test from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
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
  const { version } = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  assert.equal(desc.payload.version, version);
  assert.equal(dispatchExpedient({ version: 1, requestId: 'version', operation: 'describe' }).result.version, version);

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

test('CLI entry point evaluates the generated draft when no résumé file is provided', (t) => {
  const cli = join(ROOT, 'cli_anything', 'resume_lab', 'cli.mjs');
  const common = ['--job', join(ROOT, 'examples', 'job.json'), '--profile', join(ROOT, 'examples', 'profile.json')];
  function run(command, ...extra) {
    const output = spawnSync(process.execPath, [cli, command, ...common, ...extra], { encoding: 'utf8' });
    assert.equal(output.status, 0, output.stderr || output.stdout);
    const { ok, envelope } = JSON.parse(output.stdout);
    assert.equal(ok, true);
    assert.equal(envelope.status, 'OK');
    assert.equal(envelope.sideEffects, false);
    return envelope.result;
  }
  const text = run('generate');
  const fixtureDir = mkdtempSync(join(tmpdir(), 'resume-lab-test-'));
  const resumeFile = join(fixtureDir, 'fictional.txt');
  writeFileSync(resumeFile, text);
  t.after(() => { unlinkSync(resumeFile); rmdirSync(fixtureDir); });
  const evaluated = run('evaluate');
  assert.deepEqual(evaluated, run('evaluate', '--resume', resumeFile));
  assert.equal(evaluated.matrix.find((row) => row.term === 'AWS Lambda').exactMatch, true);
  assert.ok(evaluated.rows.find((row) => row.name === 'Document parsing').points > 0);
  assert.equal(evaluated.gateStatus, 'CONDITIONAL');
  assert.equal(evaluated.score, null);
  assert.equal(evaluated.readyForHumanApproval, false);
});
