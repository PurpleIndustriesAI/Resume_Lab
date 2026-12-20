#!/usr/bin/env node
// CLI-Anything agent-native harness for Violet Relay Resume Lab (JSON + REPL + describe).

import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createRequire } from 'node:module';
import { dispatchExpedient, HYGIENE_CONTRACTS } from '../../integration/expedient-bridge.mjs';
import { rustStatus } from '../../integration/rust-bridge.mjs';

const { version } = createRequire(import.meta.url)('../../package.json');

export const MANIFEST = Object.freeze({
  schema: 1,
  name: 'cli-anything-resume-lab',
  version,
  application: 'Violet Relay Resume Lab',
  license: 'MIT',
  network: false,
  commands: [
    { name: 'describe', risk: 'read', summary: 'Print machine-readable CLI-Anything manifest' },
    { name: 'status', risk: 'read', summary: 'Inspect Resume Lab, Rust acceleration, and local hygiene contracts' },
    { name: 'rust-status', risk: 'read', summary: 'Inspect rl_fast Rust acceleration bridge status' },
    { name: 'propose', risk: 'read', summary: 'Propose evidence statements from raw text (never auto-verifies)' },
    { name: 'map', risk: 'read', summary: 'Map job requirements to verified profile evidence JSON files' },
    { name: 'generate', risk: 'read', summary: 'Generate deterministic tailored draft from job + profile JSON files' },
    { name: 'evaluate', risk: 'read', summary: 'Run independent ATS assessment on job + profile + resume JSON' },
    { name: 'humanize-preview', risk: 'read', summary: 'Preview local English editorial suggestions with protected-term checks' },
  ],
});

function parseFlags(args) {
  const flags = {};
  const pos = [];
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        if (key === 'protect') {
          flags.protect = flags.protect || [];
          flags.protect.push(next);
        } else {
          flags[key] = next;
        }
        i += 1;
      } else {
        flags[key] = true;
      }
    } else {
      pos.push(a);
    }
  }
  return { flags, pos };
}

export function runArgv(argv) {
  const { flags, pos } = parseFlags(argv);
  const cmd = pos[0];
  if (!cmd || cmd === 'help') {
    return { code: 0, payload: { ok: true, commands: MANIFEST.commands.map((c) => c.name), hint: 'Run `describe` for full schema.' } };
  }
  try {
    if (cmd === 'describe') return { code: 0, payload: MANIFEST };
    if (cmd === 'rust-status') return { code: 0, payload: { ok: true, ...rustStatus() } };
    if (cmd === 'status') {
      return {
        code: 0,
        payload: {
          ok: true,
          name: MANIFEST.application,
          version: MANIFEST.version,
          license: MANIFEST.license,
          rustAcceleration: rustStatus(),
          contracts: HYGIENE_CONTRACTS,
        },
      };
    }
    if (cmd === 'propose') {
      const text = flags['text-file'] ? readFileSync(flags['text-file'], 'utf8') : String(flags.text || '');
      const kind = String(flags.kind || 'manual');
      const res = dispatchExpedient({ version: 1, requestId: 'cli-propose', operation: 'propose', payload: { text, kind } });
      return { code: 0, payload: { ok: true, envelope: res } };
    }
    if (cmd === 'humanize-preview') {
      const text = flags['text-file'] ? readFileSync(flags['text-file'], 'utf8') : String(flags.text || '');
      const locale = String(flags.locale || 'en-US');
      const protectedTerms = flags.protect || [];
      const res = dispatchExpedient({
        version: 1,
        requestId: 'cli-humanize',
        operation: 'humanize-preview',
        payload: { text, options: { locale, protectedTerms } },
      });
      return { code: 0, payload: { ok: true, envelope: res } };
    }
    if (cmd === 'map' || cmd === 'generate' || cmd === 'evaluate') {
      if (!flags.job || !flags.profile) {
        return { code: 2, payload: { ok: false, error: `${cmd} requires --job <job.json> and --profile <profile.json>` } };
      }
      const job = JSON.parse(readFileSync(flags.job, 'utf8'));
      const profile = JSON.parse(readFileSync(flags.profile, 'utf8'));
      const payload = { job, profile };
      if (cmd === 'evaluate') {
        if (flags.resume) {
          if (typeof flags.resume !== 'string') throw new Error('--resume requires a file path.');
          payload.resume = readFileSync(flags.resume, 'utf8');
        } else {
          const generated = dispatchExpedient({ version: 1, requestId: 'gen', operation: 'generate', payload });
          if (generated.status !== 'OK' || typeof generated.result !== 'string' || !generated.result.trim()) {
            throw new Error('No generated résumé text was available to evaluate.');
          }
          payload.resume = generated.result;
        }
        payload.review = { approved: Boolean(flags.approved) };
      }
      const res = dispatchExpedient({ version: 1, requestId: `cli-${cmd}`, operation: cmd, payload });
      return { code: 0, payload: { ok: true, envelope: res } };
    }
    return { code: 2, payload: { ok: false, error: `Unknown command: ${cmd}` } };
  } catch (err) {
    return { code: 2, payload: { ok: false, error: String(err.message || err) } };
  }
}

async function repl() {
  console.log(`${MANIFEST.application} CLI-Anything REPL v${MANIFEST.version}. Type describe or exit.`);
  const rl = createInterface({ input: process.stdin, output: process.stdout, prompt: 'resume-lab> ' });
  rl.prompt();
  for await (const raw of rl) {
    const line = raw.trim();
    if (line === 'exit' || line === 'quit') break;
    if (line) {
      const { payload } = runArgv(line.split(/\s+/));
      console.log(JSON.stringify(payload, null, 2));
    }
    rl.prompt();
  }
  rl.close();
}

const isMain = process.argv[1] && (process.argv[1].endsWith('cli.mjs') || process.argv[1].endsWith('cli-anything-resume-lab'));
if (isMain) {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    await repl();
  } else {
    const compact = args.includes('--json') || args[0] === 'describe';
    const { code, payload } = runArgv(args);
    console.log(JSON.stringify(payload, null, compact ? 0 : 2));
    process.exitCode = code;
  }
}
