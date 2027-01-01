# Violet Relay Resume Lab

Resume creation and evidence review for Purple Industries and Violet Relay. MIT licensed, with no external runtime dependencies. A browser-based resume workspace with Expedient Employment integration.

## Table of contents

* [Applicant voice and writing standards](docs/AUTHOR_PERSPECTIVE.md)

* [Match the posting format](#match-the-posting-format)
* [Complete generation workflow](#complete-generation-workflow)
* [Implemented](#implemented)
* [License](#license)
* [Start (for authorized developer, NOT Freechain upload task)](#start-for-authorized-developer-not-freechain-upload-task)
* [Read in order](#read-in-order)
* [Status boundaries](#status-boundaries)
* [0.3.0 review additions](#030-review-additions)
* [0.4 design and editorial review](#04-design-and-editorial-review)
* [Successful resume research](#successful-resume-research)
* [Optional wording assistant](#optional-wording-assistant)
* [Release readiness](#release-readiness)
* [Engineering standards](#engineering-standards)
* [Applicant voice and prose quality](#applicant-voice-and-prose-quality)

## Match the posting format

[Posting format and export readiness](docs/Posting_Format/README.md) explains the new local format panel. Choose PDF, DOC, DOCX, HTML, link or form from actual posting evidence instead of treating every application as a Word document. Use the verified output route, preview the text, review the actual file, and retain known capability limits.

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

## Successful resume research

See the [real public successful resume case archive](examples/Successful_Resumes/README.md) for original creator source links, reported outcomes and transferable design principles. The [fictional practice gallery](examples/Entry_Level/README.md) remains separate.

## Optional wording assistant
Optional English wording suggestions with per-edit approval. Native-language review is required for other locales. See [security and integration gates](docs/HUMANIZER.md). No external humanizer is installed or enabled.

## Release readiness

Native desktop and mobile packages require platform-specific build, installation, functional and security verification before publication. The current browser implementation and documented integration capabilities do not establish native release readiness.

## Engineering standards

See [Engineering standards](AGENTS.md) for naming, direct verification, security and publication requirements.

## Applicant voice and prose quality

Write the profile, cover letter and personal narrative in my first person voice. Use concise action verbs and implied first person in resume bullets. State what I actually did, the context and verified results. Avoid narrator phrases such as 'the owner reported' or 'the candidate said'. Keep provenance, evidence confidence, review notes and optional gaps in the private review record rather than the outward narrative.

Use no discretionary hyphens, en dashes or em dashes in authored prose. Prefer natural wording, commas, complete sentences and date ranges written with 'to'. Preserve exact official names, identifiers, contact details, URLs, code, quoted text and required disclosures. Never change an exact job requirement or source fact to satisfy style. Review unfamiliar compounds rather than silently changing their meaning.

Present verified education, coursework, training and credentials affirmatively. Do not invent a degree or completion status. Leave unnecessary deficit commentary out of optional resume narrative; answer required application questions and material eligibility disclosures accurately and completely. Review unresolved statements before release. Read [AI Prose](https://github.com/PurpleIndustriesAI/AI_Prose) for the canonical writing standards.

[Applicant voice and writing standards](docs/AUTHOR_PERSPECTIVE.md).
