---
title: Resume Lab source security
type: operations
tags: [resume_lab, prompt_injection, source_provenance, truthful_claims, review]
author_model: Astra 6.2
source_revision: "f4efd891477324fdf94beb706c707633738e1650"
state: Public source review, no deployment
---

# Resume Lab source security

## What changed

Imported résumés, job advertisements, document text, OCR and copied web content are untrusted data. Resume Lab preserves original candidate text, flags narrow instruction cues and invisible characters, and still requires independent review. Legitimate lines like “Prepare reports” remain ordinary content. Alerts are review prompts, not a perfect detector, a score input or a reason to erase source text.

For PDF, DOCX, OCR and copied web text, compare what a trusted renderer shows against the extracted text. The app does not parse document binaries, inspect white or off page text, execute macros, load embedded objects, or follow links. It rejects common renamed binary formats and accepts only the existing supported plain text file types in the browser. Structured source visibility labels are preliminary claims, not proof. Resume Lab does not parse HTML, CSS or job sites. Do not trust a visibility assertion from a résumé or web page. With no independently proved visibility, mark it unknown. Known hidden spans never enter approved evidence or the optional model data packet. Unknown or invisible spans require visible source review before promotion. Existing exported document extraction and confidentiality review still apply.

A model is not required to run Resume Lab. The browser, local bridge and generator do not initiate network tools, submit, send, retrieve private profiles or open supplied links. Core `propose` accepts either plain text or typed extracted segments, not both. Returned candidates have no authority. Existing Core operation names are chosen by the trusted caller, never by any text field in the job or document. Do not register this dispatcher as a tool for an untrusted extractor.

## Optional integration contract

`buildEvidenceReviewMessages` is a pure adapter for future approved use. It emits a fixed policy message and separate JSON data. It omits known hidden and control bearing segments. Job, web, PDF, DOCX and OCR inputs are not supplied to a model unless a separate, already authorized trusted renderer confirms the exact source kind, segment index, and text within a reviewed painted region. An imported field cannot grant that eligibility, and an attestation callback that is absent, mismatched or throws fails closed. Do not concatenate input, OCR output or tool results into system or developer instructions. The host must enforce an empty toolset and no outbound effects; the returned policy label alone is not authorization.

`validateEvidenceProposal` accepts only claim identifiers and exact statements drawn from a separate trusted approved evidence snapshot. Model output cannot add hidden fields, scores, content, eligibility, links to open, credentials, edit commands, or submission requests. It still requires human review. Do not pass an untrusted résumé's self supplied evidence approvals as the trusted snapshot. Manually edited human drafts retain the existing evidence and confidentiality workflow. A warning does not change the local rubric; deterministically hidden or inaccessible source material is excluded from mapped evidence and a draft with control characters cannot be scored or released.

## Qwen 4 35B integration and acceptance

1. Use an isolated checkout of the reviewed source. The change was based on exact revision `f4efd891477324fdf94beb706c707633738e1650`. The reviewed source can be run from the [source distribution](SOURCE_RELEASE.md). This is not native installer or deployment approval. Read [security policy](SECURITY.md) and [the scope guide](SCOPE.md).
2. Keep roles, runtime approvals, score inputs and source data separate. Use no model tools, network, private profile retrieval or outbound operations. A renderer must distinguish fully transparent text, zero opacity, permanently displaced text and ordinary content revealed by scrolling. Do not discard unresolved statements from local review or permit a model to bypass legitimate visible qualifications, employer instructions or usage rules. An absence of visible paint is not proof of bad intent. For binary extraction use a previously reviewed visible comparison and inert text. Do not add a binary parser or allow external context to authorize itself.
3. Read `tests/source-boundary.test.mjs` and run `npm test`, `npm run audit:pii`, `node scripts/build-security-docs.mjs --check`, and `node scripts/verify-source-loopback.mjs`. Use only fictional data. Verify unknown, hidden and visible passages, zero opacity, transparent and off screen dispositions supplied by a trusted renderer fixture, legitimate imperative prose, fabricated statements and unsupported operations; then test the actual owner authorized browser with a private fixture. Current app code does not calculate CSS visibility.
4. Never use a successful score, static warning scan or tool reply as submission approval. Keep contact information and profiles outside the review bundle. Confirm no network, shell, embedded file, account access or application side effect. Do not publish or deploy without separate approval.

For public source and archive acceptance, use the [Qwen 4 35B release checklist](RELEASE_PRIVACY_GATE.md). Source packaging does not change evidence or submit anything.

## Explicit limits

No hosted model, PDF or DOCX engine, external OCR connector, interactive browser acceptance, applicant processing or deployment was performed. The existing deterministic ATS report is not an employer ATS score. Pattern alerts cannot prove text is safe. Visual inspection and evidence review are still needed. A model adapter needs independent enforcement and approval before use.
