// Bounded stdin/stdout bridge connecting Violet Relay Resume Lab with Expedient Employment,
// plus declarative opt-in local descriptors for Clean Laundry and TurnItOut release hygiene.
// Zero network calls, zero external dependencies, zero shell execution, zero proprietary code.

import { createRequire } from 'node:module';
import { dispatch } from './core-cli.mjs';

const { version } = createRequire(import.meta.url)('../package.json');

export const HYGIENE_CONTRACTS = Object.freeze({
  humanizer: {
    mode: 'local_rule_based',
    operation: 'humanize-preview',
    requiresExplicitEditApproval: true,
    externalTurnitoutSaaSDisabled: true,
    network: false,
  },
  cleanLaundry: {
    mode: 'local_crew_cli_opt_in',
    purpose: 'Post-generation image EXIF/C2PA/metadata cleanup and conservative Unicode text hygiene',
    preservesOriginals: true,
    network: false,
  },
  turnItOut: {
    mode: 'local_crew_release_gate_opt_in',
    purpose: 'Hash-verified outbound asset release gate (SHA256 receipt + metadata rebuild confirmation)',
    externalApiDisabled: true,
    network: false,
  },
  expedientEmployment: {
    mode: 'stdin_stdout_envelope',
    supportedOperations: ['propose', 'map', 'generate', 'evaluate', 'humanize-preview', 'describe'],
    maxInputBytes: 1_000_000,
    sideEffects: false,
  },
});

export function dispatchExpedient(req) {
  if (req && req.version === 1 && req.operation === 'describe') {
    return {
      version: 1,
      requestId: typeof req.requestId === 'string' ? req.requestId : 'describe',
      status: 'OK',
      result: {
        name: 'violet-relay-resume-lab',
        version,
        contracts: HYGIENE_CONTRACTS,
      },
      sideEffects: false,
    };
  }
  return dispatch(req);
}
