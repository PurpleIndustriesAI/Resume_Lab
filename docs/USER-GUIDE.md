# User guide and data contract

## Table of contents

* [Prepare a private application](#prepare-a-private-application)
* [Schema](#schema)
* [Strict rubric](#strict-rubric)
* [ATS research basis](#ats-research-basis)
* [v0.2 local intake and DOCX](#v02-local-intake-and-docx)
* [Draft version review](#draft-version-review)
* [Choose the format requested by the posting](#choose-the-format-requested-by-the-posting)

## Prepare a private application

Use the fictional example to learn the schema. Copy it to a private encrypted folder outside the repository. Replace values with authorized, accurate information. Do not enter internal employer names, confidential procedures, source code or documents. Use descriptive project labels. Public-safe means approved for external disclosure, not public on the Internet.

1. Obtain a verified job description and record source, date, title, location, compensation, availability, qualifications and sponsorship. Use one position per company when requested. If blocked, mark unverified and find another listing; never claim access.
2. Create one requirement for each distinct mandatory or preferred term. Assign a stable ID. Link only relevant evidence IDs. Use a separately reviewed gate list for degree or equivalent experience, relevant years, language, work authorization, licenses and other actual mandatory conditions. Mark unknown where necessary. A pass needs a reason.
3. Add one evidence item per defensible statement. Include status, terms, category, safe-to-disclose boolean and private source reference. Source references must stay private. The app does not authenticate the source or enforce its presence. Use `verified` only when a record was checked, `supported` for credible but less direct evidence, `partial` for incomplete coverage, `transferable` for adjacent experience, `unverified` or `not-satisfied` otherwise. Keep private evidence out of resume text and never export it to employers.
4. Enter job JSON and evidence JSON. Generate draft. The generator uses matched safe verified/supported statements and safe credentials only. The name, contact and summary fields are user-supplied and require separate review. It does not automatically create chronology; edit the generated text to include employer, role and dates, then check them against records.
5. Run an independent review. Assign qualitative points only where evidence supports them. Check extraction from the actual file intended for submission, not just the textarea. The MVP generates TXT; create DOCX/PDF in a trusted editor if required, extract and inspect final text, and check layout manually. Check accuracy and confidentiality. Add the rationale. Evaluate. Any edits to the job, profile or resume reset the manual review fields.
6. Export the private report and reviewed resume only when the readiness gate permits. The report can contain restricted terms. Never attach the report to an application. The export gate is a workflow aid, not security against a deliberate copy/paste.
7. Clear session and close the tab. Browser/OS extensions, clipboard, screenshots, memory, crash recovery and file downloads are outside the application's control. Disable autofill or untrusted extensions and use a trusted device. No persistent application storage exists.

## Schema

See `examples/job.json` and `examples/profile.json`. Job: title, source metadata (optional), requirements array of {id, term, kind, evidenceIds}, gates array of {name, status, reason}. Profile: displayName, contact, summary, blockedTerms, evidence array of {id, statement, status, publicSafe, category, terms, source}. Evidence source metadata is for reviewers; scoring does not independently retrieve or validate it. Never put real inputs in the deployed asset directory.

## Strict rubric

- Parsing 10: three headings and minimum text length form a provisional 5-point heuristic; 10 only if extraction is manually confirmed. This is not PDF/DOCX parsing.
- Mandatory 25 and preferred 10: mean of exact term presence × linked evidence confidence (verified 1, supported .75, partial .4, transferable .25, unverified/not satisfied 0). Evidence must be approved for disclosure and carry a matching term in both its term list and evidence statement. Each unique requirement should appear once. No keyword count bonus. If a category is absent, score remains incomplete rather than auto-awarding points; a future policy should support explicit reviewed N/A normalization.
- Relevance 20, achievements 20, credentials 10: human ratings, not automated. For each, give zero for missing evidence, roughly half for incomplete evidence, full only for complete documented alignment. Explain deductions in notes. Measured outcomes require test setup and supporting results.
- Confidentiality 5: zero on listed restricted term match; otherwise requires manual review to score 5. Literal matching is not a comprehensive DLP system. Manual review must detect aliases, confidential substance and unsupported claims.
- Readiness is separate from score. All gates pass with reasons, mandatory terms have full verified credit, review complete, no restricted term matches, extraction confirmed, minimum structure present and review notes present. A perfect score cannot override a failed gate. The label means ready for HUMAN approval only, never permission to submit.

## ATS research basis

Greenhouse supports exact keyword filtering and configurable rejection rules; Lever parses readable resume content and supports candidate searching. The lab simulates only selected principles. Actual systems and employer screening configurations vary. References checked 2026-12-05:

https://support.greenhouse.io/hc/en-us/articles/27104809835291-Talent-Filtering
https://support.greenhouse.io/hc/en-us/articles/360000653472-Auto-reject
https://help.lever.co/s/article/Understanding-Resume-Parsing
https://help.lever.co/s/article/Searching-the-Database-for-Candidates

## v0.2 local intake and DOCX
Use the evidence interview to paste or load text from a base resume, owned LinkedIn export, notes or credentials. Only local TXT/CSV/JSON/MD supported. Start local mic only when available; type otherwise. Extract proposals, review exact wording, add source reference and exact terms, approve public disclosure. Each approved proposal is supported rather than independently verified. Map exact terms, review JSON and gates. Generate a draft; download the explicitly marked draft DOCX for independent extraction and rendering in a trusted local app, then review and attest. Any edit clears review. Reviewed DOCX/TXT export is enabled only when gates and review pass; visual DOCX has purple headings only. PDF/advanced visual templates and commercial ATS integrations are not implemented. Keep all files private.

## Draft version review

The [private draft versions guide](Draft_Versions/README.md) describes the separate local section editor and named version history. Open Draft versions from Design atelier. Backup is explicit and private; restored sections remain drafts and require the normal evidence and final export review. Existing approved resume files and renderer behavior are unchanged.

## Choose the format requested by the posting

See [posting format and export readiness](Posting_Format/README.md). Save exact posting evidence and the requested format before using the matching preparation action. Existing export review and separate exact layout and extraction checks still apply.
