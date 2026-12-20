# 0.4.3 | postings without preferred skills

- Evaluate the actual generated draft when the CLI runs without a résumé file. The approval gates and manual review requirements are unchanged.
- Serve the wording assistant module needed to load the browser workspace. Check the full browser module chain on the loopback server.
- Report the same package version in both CLI description endpoints. Limit the portable package to the runtime, fictional fixtures and diagram; the source manifest is not shipped as a package checksum.

- Score a posting that names mandatory skills but no preferred skill. That part is marked as not applicable and the other parts are scaled to 100. Before, such a posting could never get a score, whatever the review said.
- Keep the release threshold of 90, every gate and the full proof of each mandatory skill as they were. A posting without a mandatory skill still gets no score.
- Bring the engine version in line with the package version.

# 0.4.2 | tailoring loop and git rules docs

- Add docs/Tailoring_Loop.md. It describes the generic steps to tailor a resume for one posting.
- Add docs/Git_Rules.md. It summarizes the Git Rules for this repository.
- Bump the package version to 0.4.2.

# 0.4.1 | local editorial suggestions

- Add optional, bounded English phrase suggestions with protected terms and explicit per-edit consent.
- Reopen ATS and evidence review after any edit. Add Command Core preview-only operation.
- Document proprietary Turnitout license and deny-by-default vendor gates.

# Changelog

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
