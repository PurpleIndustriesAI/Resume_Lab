# Developer Integration Notes: Violet Relay Resume Lab v0.4.1

## Overview

Violet Relay Resume Lab is a zero-dependency, offline, evidence-driven resume workshop designed for Purple Industries and Violet Relay. This branch (`feature/resume-lab-v0.4.1`) delivers the verified v0.4.1 source package plus typed integration contracts for Expedient Employment and local Purple Industries hygiene tools.

## Included Capabilities

1. **Evidence-Driven Intake & Mapping (`public/intake.mjs`, `public/engine.mjs`)**
   * Local TXT/CSV/JSON/Markdown intake and structured requirement mapping.
   * Explicit disclosure and source-approval boundaries; unverified statements stay marked unverified.
2. **Design Studio & Role Catalog (`public/design-studio.mjs`, `public/design-catalog.mjs`)**
   * 60 design families, paired light/dark HTML exports, script-specific font fallbacks, 28 motif tokens, and fictional role samples under `examples/role-samples/`.
3. **Local Humanizer (`public/humanizer.mjs`, `docs/HUMANIZER.md`)**
   * Rule-based English editorial suggestions with per-edit approval and case-sensitive protected-term occurrence verification.
   * Skips URLs, quotations, non-ASCII lines, and disclosure/credential markers; zero external API calls.
   * External proprietary `Turnitout-Humanizer` SaaS remains strictly disabled.
4. **Expedient Employment & Local Crew Hygiene Bridge (`integration/expedient-bridge.mjs`)**
   * Exposes bounded stdin/stdout JSON envelope operations (`describe`, `propose`, `map`, `generate`, `evaluate`, `humanize-preview`) with zero network calls and zero side effects.
   * Declares fail-closed local CLI hygiene contracts for:
     * **Clean Laundry (local Crew app):** post-generation PNG/JPEG/WebP metadata/EXIF/C2PA scrubbing and conservative Unicode text hygiene, preserving originals.
     * **TurnItOut (local Crew app):** hash-verified outbound asset release receipts (`SHA-256` match + metadata cleanup confirmation).

## Security & Scope Boundaries

* Verified `MANIFEST.sha256`: 83/83 source files matched before integration additions.
* Zero personal data, zero real candidate resumes, zero credentials, zero cloud deployments, and zero external runtime dependencies.
* Private repository visibility by default; no software license assigned without explicit owner approval.
* Deployment instructions in `docs/DEPLOYMENT.md` are reserved for a separately authorized future release task.
