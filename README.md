# Violet Relay Resume Lab

Resume creation and evidence review for Purple Industries and Violet Relay. MIT licensed, with no external runtime dependencies. A browser-based resume workspace with Expedient Employment integration.

## Complete generation workflow

![Violet Relay Resume Lab complete generation workflow](docs/assets/workflow-loop-diagram.svg)

* High-resolution metadata-free PNG edition: [docs/assets/workflow-loop-diagram.png](docs/assets/workflow-loop-diagram.png)
* Detailed HTML release notes: [docs/RELEASE-NOTES.html](docs/RELEASE-NOTES.html)
* Integration guide (Expedient Employment, Clean Laundry, TurnItOut): [docs/INTEGRATION-NOTES.md](docs/INTEGRATION-NOTES.md)

## Implemented
- Static browser app with violet interface, responsive cards, subtle animated arc and reduced-motion handling.
- Local TXT/CSV/JSON/Markdown file intake, manually typed notes, user-provided LinkedIn export text, guided interview with optional on-device speech recognition and local speech synthesis. No automatic scraping, server uploads, recording persistence or cloud fallback.
- Candidate statement extraction (line splitting, not intelligent parsing), explicit disclosure/source approval, evidence JSON and exact requirement mapping. Approved evidence remains user-attested, not independently verified.
- Deterministic evidence selection and plain text draft, human-edited draft, ATS-style weighted report and separate mandatory gates, final export review lock, local TXT/JSON/DOCX export. Purple DOCX is a simple tinted heading variant, not the full branded template. Draft DOCX is explicitly unapproved and intended for independent extraction/render review.
- Bounded stdin/stdout Command Core & Expedient Employment adapters (`integration/core-cli.mjs`, `integration/expedient-bridge.mjs`) for `describe`, `propose`, `map`, `generate`, `evaluate`, and `humanize-preview`. No network, subprocess execution, credentials, or automatic submission.
- **Rust-Anything acceleration (`rust/rl_fast/`):** zero-`unsafe` (`#![forbid(unsafe_code)]`), zero-dependency Rust crate accelerating lexical normalization, phrase matching, and protected-term checks with 100% JS parity verification (`node scripts/rust-anything-verify.mjs`) and transparent pure-JS fallback.
- **CLI-Anything agent harness (`cli_anything/resume_lab/cli.mjs`):** machine-readable `describe`, compact `--json` output, and interactive REPL (`node cli_anything/resume_lab/cli.mjs`).
- **Security & PII gate (`scripts/security-pii-audit.mjs`):** automated pre-publish scan confirming zero personal data, credentials, or local user paths.

## License

MIT License. See [LICENSE](LICENSE).

## Start (for authorized developer, NOT Freechain upload task)
Requires Node.js 22+. `npm test`; `npm start` serves only on loopback port 8787. Open http://127.0.0.1:8787. Use fictional data first. Browser test: `python scripts/browser-test.py` requires installed Playwright and Chromium; never override an administrator denial. See `VERIFICATION.md` for actual results.

## Read in order
1. `FREECHAIN.md` — upload-only release scope and git verification.
2. `docs/PROJECT-PLAN.html` — architecture, release phases and UX.
3. `docs/COMMAND-CORE.md` — typed adapter, policy, identity, acceptance criteria.
4. `docs/VIOLET-RELAY.md` and `docs/DEPLOYMENT.md` — both hostnames and integration inventory.
5. `docs/SECURITY.md` — privacy, threat model and deployment gates.
6. `docs/GENERATION-AND-ATS.md`, `prompts/RESUME-AGENT.md`, `docs/RESEARCH.md` — resume methodology, training and independent judge.
7. `docs/INTAKE-AND-VOICE.md`, `docs/DESIGN.md`, `docs/ROADMAP.md`, `docs/USER-GUIDE.md` — experience and planned features.

## Status boundaries
Live deployment and release verification remain outstanding. No access to live Violet Relay settings was established. No real provider account, LinkedIn profile API, document upload parser for PDF/DOCX, full duplex voice, model gateway, customer login, payment, job submission, cloud storage or commercial ATS is integrated. Implementation plans define the gates to add them. Never put real candidate data into this repository. A score is not a hiring prediction. See verification notes before any deployment.

## 0.3.0 review additions
Browse `/design-catalog.html` for 30 synthetic design previews. Read `docs/INTERNATIONAL-AND-DESIGN.md` and `docs/ITERATIVE-APPLICATION.md` for multilingual market policies, cover letter tailoring, role seniority and bounded revision workflow. Locale and iteration helpers are tested; only continuous script lexical matching and the catalog link are integrated into the existing browser app. Full locale-aware generation, 30 DOCX/PDF designs, native language validation, automatic multiagent interview and continuous improvement service are not implemented. Existing prototype export formats remain unchanged. Source-only Git upload via FREECHAIN.md; no live deployment. Personal review drafts are separate and must not be committed.

## 0.4 design and editorial review
60 selectable design families, paired light/dark HTML exports, script-specific font fallbacks, 28 motif tokens, original role sample library under `examples/role-samples/`. Local editorial audit checks placeholders, template labels, repetitive language and controls without rewriting or removing provenance. Reviewed export requires internal score >=90 and all existing gates; draft remains available. See `docs/UPSTREAM-REVIEW.md`, `docs/ROLE-DESIGN-POLICIES.md`. No third-party code integrated; no external calls.

## Optional wording assistant
Optional English wording suggestions with per-edit approval. Native-language review is required for other locales. See [security and integration gates](docs/HUMANIZER.md). No external humanizer is installed or enabled.

## Release readiness

The portable npm package contains the CLI, browser files and fictional examples. It requires Node.js 22 or newer and does not install native Rust acceleration. From a verified source checkout, inspect the package contents with `npm pack --dry-run --ignore-scripts --offline`. Install the resulting archive in a clean test directory, generate a draft from the fictional examples, and compare evaluation with and without an explicit generated draft. The reports must match. Run the source tests and record native Windows, macOS and Linux install results before claiming support on all three. This archive is not a desktop installer.

Native desktop and mobile packages require platform-specific build, installation, functional and security verification before publication. The current browser implementation and documented integration capabilities do not establish native release readiness.

## Engineering standards

See [Engineering standards](AGENTS.md) for naming, direct verification, security and publication requirements.

## Resume evidence index

[Generation, privacy gates, tests and mind map](docs/ATS_Evidence_Index.html)

Graphic artist and design applications: [ATS resume and portfolio companion guide](docs/ATS_Evidence_Index.html#design). Generate a draft from the exact job and approved evidence to see separate portfolio selection notes. No samples or client details are invented.
