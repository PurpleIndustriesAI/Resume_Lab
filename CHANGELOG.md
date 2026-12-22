# Changelog

## 0.4.4 | source security

* Source release review adds a bounded privacy scanner, redacted findings, exact diagram pin and ten fictional regressions. The browser and applicant evidence logic are unchanged. See the [privacy gate](docs/RELEASE_PRIVACY_GATE.md).

* Preserve imported text as untrusted data. Keep source instructions separate from policy, show advisory flags, and preserve valid employer requirements.
* Keep hidden or unverified extracts out of optional model input unless an independent renderer confirms the exact visible text. Known hidden text remains ineligible for approved evidence.
* Accept only exact approved statements in the optional model response. Scores, eligibility and outbound actions remain outside that response contract.
* Validate typed intake through the browser and Command Core adapter. Restore the static humanizer module route used by the app.
* Add the source security runbook, Qwen 4 35B instructions, tagged HTML index, mind map and LLM wiki. Adds a reproducible source ZIP builder and corrects the asynchronous browser smoke test. No provider, PDF or DOCX parser, outbound browser automation, native installer or deployment is added.

See [current patch notes](docs/RELEASE-NOTES.html) and [verification](VERIFICATION.md#source-security-review).

## 0.4.3 | postings without preferred skills

- Score a posting that names mandatory skills but no preferred skill. That part is marked as not applicable and the other parts are scaled to 100. Before, such a posting could never get a score, whatever the review said.
- Keep the release threshold of 90, every gate and the full proof of each mandatory skill as they were. A posting without a mandatory skill still gets no score.
- Bring the engine version in line with the package version.

## 0.4.2 | tailoring loop and git rules docs

- Add docs/Tailoring_Loop.md. It describes the generic steps to tailor a resume for one posting.
- Add docs/Git_Rules.md. It summarizes the Git Rules for this repository.
- Bump the package version to 0.4.2.

## 0.4.1 | local editorial suggestions

- Add optional, bounded English phrase suggestions with protected terms and explicit per-edit consent.
- Reopen ATS and evidence review after any edit. Add Command Core preview-only operation.
- Document proprietary Turnitout license and deny-by-default vendor gates.

## 0.2.0
- Added user-reviewed source intake, on-device guided voice interview with typed fallback, exact evidence mapping and hidden-control checks.
- Added deterministic DOCX export with separate unapproved draft and reviewed ATS/purple variants.
- Added bounded Command Core CLI and envelope schema.
- Added dual-domain Cloudflare templates, Violet Relay compatibility plan, research references, resume prompt, secure integration and implementation roadmap.
- 30 unit tests pass; local HTTP and DOCX XML verification pass; browser policy blocker remains. No production deployment or Git push.

## 0.3.0 review
- Add 30 synthetic design previews and role/design selection helper.
- Add initial locale policies for nine markets, arbitrary locale intake with review flags, Unicode-aware continuous script lexical signals in existing evaluator.
- Add bounded evidence interview/revision advisory functions and tests.
- Add international application and continuous improvement specifications. Existing export pair unchanged; visual QA and full end-to-end multilingual integration pending.

## 0.4.0 review
- Added 60 design families, light/dark pairs, role-specific motif and font controls, HTML export.
- Added nine synthetic role resumes in paired editions and offline gallery.
- Added independent local editorial audit and enforced 90 point export threshold.
- Added upstream evaluation plan, role design policies, and continuous improvement gates. No third-party packages executed or live deployment.
