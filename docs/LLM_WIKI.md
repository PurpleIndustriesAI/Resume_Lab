---
title: Resume Lab LLM wiki
type: repository_index
tags: [resume_lab, source_security, evidence, review]
author_model: Astra 6.2
state: Source review
---

# Resume Lab LLM wiki

Use this page to index repository documentation only. Do not ingest real profiles, intake statements, drafts, browser data, credentials or review outputs.

* [User guide](USER-GUIDE.md) and [tailoring loop](Tailoring_Loop.md): approve real evidence, map it to one posting and run final review.
* [Source boundary](SOURCE_SECURITY.md): separate untrusted document data, fixed policy, approved evidence and output decisions.
* [Security policy](SECURITY.md): disclosure rules, text extraction limits and no automatic submission.
* [Generation and ATS](GENERATION-AND-ATS.md): deterministic rubric and manual verification. No official ATS score.
* [Intake and voice](INTAKE-AND-VOICE.md), [design](DESIGN.md) and [editorial checks](HUMANIZER.md): input, layouts and human approval.
* [Command Core](COMMAND-CORE.md), [integration notes](INTEGRATION-NOTES.md) and [deployment policy](DEPLOYMENT.md): typed extension points and gated external systems, not live integrations.
* [Source ZIP build and verification](SOURCE_RELEASE.md): supported package format, exact Git provenance and unverified platforms.
* [Release privacy gate](RELEASE_PRIVACY_GATE.md): synthetic fixtures, redacted audit output, exact archive inventory, and Qwen 4 35B steps.
* [Patch notes](RELEASE-NOTES.html), [changelog](../CHANGELOG.md) and [verification](../VERIFICATION.md): current source review, historical notes and native test gaps.
* [Source and policy index](INDEX.html): categorized links and tags.
* [Source and policy mind map](MINDMAP.html): related code, constraints and tests.

Keep the source revision and evidence status when indexing. The proposal contract is not a deployed model path.

For copied job ads and web or document extracts, independent rendered visibility is required before a model receives text. The original source stays available for manual review, including valid employer requirements. See [Source boundary](SOURCE_SECURITY.md#optional-integration-contract).
