---
title: Resume Lab source release privacy gate
type: operations
tags: [resume_lab, release_privacy, archive_provenance, synthetic_tests]
author_model: Astra 6.2
state: Source review
---

# Resume Lab source release privacy gate

Begin with the exact reviewed source and an isolated folder. Keep real profiles, résumés, contact details, work history, exports, credentials and unrelated files outside this source check.

The scanner reads bounded ordinary source files. It holds on linked or unreadable paths, unexpected formats, invalid text encodings, unexpected diagram bytes, workflows, common credentials and private information patterns. Allowed synthetic mailbox hosts use exact matching. Reports contain stable codes and counts without displaying private matches, file names or the host path. Inspect surprises privately rather than relaxing the scanner or copying a real record into a test.

## Qwen 4 35B release instructions

1. Confirm the expected repository and tree, and confirm the canonical owner as both author and committer before packaging an authorized release commit. For a source review, record the existing base and proposed tree separately.
2. Use a supported patched Node.js LTS version at least 22. Run `npm test`, `npm run audit:pii`, `node scripts/build-security-docs.mjs --check` and `node scripts/verify-source-loopback.mjs`. Use fictional inputs only.
3. Check manifest coverage against the entire source inventory except the manifest itself. Compare the candidate archive independently with the reviewed source: each path, file type, permission mode, byte count and digest. Hold unexpected files, workflows, links, path collisions or a changed diagram. A structural scan cannot certify rendered text, old history or all personal details.
4. Keep approved evidence, original source tokens and suspicious imported instructions distinct. Only the owner can confirm factual claims and resume release. Preserve the reader's ability to review valid requirements. Keep the optional model adapter without tools, credentials or outbound actions.
5. Record the platform and exact evidence in the [verification log](../VERIFICATION.md#release-privacy-reconciliation). Keep separate outcomes for source archive, actual browser and native install, signature and publication. Follow the [release guide](SOURCE_RELEASE.md) and keep the [index](INDEX.html), [mind map](MINDMAP.html) and [LLM wiki](LLM_WIKI.md) synchronized.
