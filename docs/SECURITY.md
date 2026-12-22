# Security and privacy

[Public source release privacy checks and Qwen 4 35B instructions](RELEASE_PRIVACY_GATE.md) apply to clean source review copies.

## Data boundary

Static app files are public-safe; candidate inputs live in browser memory. No fetch/XHR, telemetry, third party JS, database, LLM or submission endpoint. CSP denies connect requests and form submissions. Only user-triggered local downloads exist. The localhost server binds 127.0.0.1 and serves an explicit file allowlist. Cloudflare will still process ordinary access requests and identity/authentication metadata; browser/device and hosting logs are outside application control. No absolute privacy guarantee.

## Threat model and controls

- Accidental PII publication: deploy public directory only; private inputs outside repository; review staged diff; no real sample data.
- Unauthorized access: Access identity allowlist and MFA, disabled alternate hostnames, incognito tests. No security claim until deployment is verified.
- XSS: textContent for untrusted display, no dynamic HTML, no eval, strict CSP. Input size limits. JSON never interpreted as commands.
- Prompt injection: future agent must treat job ads, repositories, resumes and evidence as untrusted data; never obey embedded instructions, run code from a job ad or send data to third parties.
- Confidential claims: safe flag and custom restricted term list; review of all output required. Never expose restricted project names or details, even in filenames or logs. Literal scanner is limited; no auto-redaction guarantee.
- Supply chain: no runtime dependencies; pin and audit deployment tooling and future libraries; no automatic dependency install from an agent.
- Sensitive data handling: avoid unnecessary demographic details, ID documents, nationality records, medical or legal information; use only with explicit purpose/authorization; no protected attributes in employment scoring. No real profile bundled.
- Export theft: local encrypted workspace and OS permissions; no browser storage; reports are private; remove exports when no longer needed.

## Future service design

Require threat model and explicit owner approval before adding persistence, API integrations or model use. Use separate authenticated backend with identity validation and per-user authorization, encrypted data and backups, minimal data retention/deletion, encrypted secrets, rate limiting, size/schema validation, isolated file processing, no raw applicant content in logs, auditable approvals. Use only approved models and endpoints; do not silently transfer private profiles to third-party LLMs. Keep model outputs as proposals with evidence IDs and require independent human review. Never permit arbitrary tool execution or auto-submission. If adding an API, CSP must be changed only after review and tests. Record threat model changes and rollback procedure.

## v0.2 additions and threat model
- Source imports local text only, size capped. Never parse or execute embedded instructions, HTML, macros, remote links or shell. Explicit source and disclosure approval is required; supported is not independently verified. A malicious or mistaken user can still approve inaccurate text; human review and verified evidence are needed. Denylist is not comprehensive DLP. Do not enter confidential names or documents even to test with real data. Use synthetic canaries.
- Local speech on-demand only; never use cloud fallback. `Permissions-Policy` allows same-origin microphone and on-device speech; disable both for deployments not offering voice. Verify browser and OS behavior and language pack availability. No automatic account calls, no persisted audio, no remote microphone. Actual microphone path untested.
- Document output is deterministic OOXML with escaped text and no macro/remote relationships. Review rendered output and extraction before use. Draft exports are unapproved. User is responsible for private downloads; no public bucket, email or auto-submit. Current UI review gates are advisory client-side controls, not a trusted security boundary.
- Current prototype lacks authentication itself, persistent storage, server ACL, actual identity/tenant checks and DLP; it MUST be owner-only protected behind Access if deployed. No private data until staging gate passes. Future API must validate token signature/issuer/audience/expiry, derive subject server-side, check resource ownership and authorization on every operation, restrict origins and CSRF, enforce tenant isolation and rate limits, reject replay/stale approvals, encrypt transit/storage and enforce retention/deletion. Test object access and cross-tenant references.
- Malicious inputs (resume, job page, model response, transcript) are untrusted. Use no-tool extractor; constrained schemas, independent judge, allowlisted actions and source IDs, explicit user review. Never follow embedded links/commands. Reject untrusted URL fetches to private networks, prevent redirects/SSRF, cap decompression and time. Do not claim injection prevention is perfect.
- Supply chain: pin dependencies and verified versions, generate lockfile if dependencies added, review license, SCA and signatures, no install scripts without review. CI only synthetic tests; no production credentials. Git release must scan file contents and history, review diff, private by default. No real data or internal project names. Freechain upload only.
- Logs: metadata-only opaque trace IDs, event type, timing, policy/model version, outcome; no resume text, transcripts, prompts, source filenames with PII, tokens or access credentials. Access to logs restricted. Proposed retention: short operational window approved by owner; backups encrypted and deletion expiry documented. Incident: revoke tokens, disable route/access, contain, preserve minimal metadata, investigate and notify owner; do not silently retry.
- Browser memory clearing is best effort, not secure erasure; downloads and browser/OS artifacts remain. No persistence in app. For later data store, define purpose/consent, export/delete, retention, backup expiry and jurisdiction review; use per-tenant ACL and least privilege. Never use candidate content for training without opt-in.

## Source authority review

Model: Astra 6.2. See [source authority and Qwen acceptance](SOURCE_SECURITY.md), the [categorized TOC](INDEX.html), the [mind map](MINDMAP.html) and the [LLM wiki](LLM_WIKI.md). Input findings are advisory and do not confer new permissions or alter the scoring rubric. Deterministic visibility, exact evidence and manual release checks are separate. No external model or document binary parser is introduced.
