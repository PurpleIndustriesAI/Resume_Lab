# Verification

## Release privacy reconciliation

Model: Astra 6.2. Candidate base `4375f0afe0849486ef961332e1162920a626c670`, tree `ee240bb1560e5cbb7ad193a8c1cf85d951fa54eb`. Reviewed 114 exact original source files, including all 29 changed blobs read by immutable source identity. Candidate app behavior is unchanged. The Linux x64 review used Node.js 24.24.0: 295 baseline tests and 305 with the ten added privacy fixtures. The prepared source review archive is unsigned; the preceding package remains a separate draft.

The [privacy gate](docs/RELEASE_PRIVACY_GATE.md) explains the independent inventory, exact byte and fictional input checks. Fresh browser acceptance on the exact revised tree, Windows and macOS reruns, native packages, signing and publication remain separate. See the [platform matrix](docs/SOURCE_RELEASE.md#supported-evidence-and-limits).

## Source security review

Reviewed against source base `f4efd891477324fdf94beb706c707633738e1650`. The 0.4.4 source distribution contains the tested browser and CLI changes and an updated smoke test.

| Check | Result |
| --- | --- |
| Node test suite | 295 passed, including eight source boundary tests and release version alignment |
| Loopback app and CLI | 13 browser module paths resolved on loopback. Unsupported HTTP writes and CLI operations were rejected. |
| Generated catalog | Index and mind map regenerate exactly. Relative catalog links, Markdown destinations and tracked file hashes were checked. |
| Repository privacy scan | Built in scan passed on the review checkout. The new diff was also reviewed for credentials, applicant data and private workspace paths. |

The prior exact review revision f568707875e4cb3d9e415e627f6c715cc8b44c3b passed Windows x64 Chrome 159 and Playwright 1.58 with fictional input, text and DOCX export, edit invalidation, responsive width, accessible source status, and no offsite requests. The timed wait for binary rejection fixed the separate test race and is now tracked. No native platform install, provider call, third party ATS comparison or deployment. All new fixtures are fictional. The app has no HTML/CSS visibility engine and does not open submitted links. The optional model contract has no installed caller.

See [patch notes](docs/RELEASE-NOTES.html) and [runbook including Qwen 4 35B](docs/SOURCE_SECURITY.md).

## Historical 0.4.1 review

Executed 2026-12-05: `npm test` passed 280/280 (259 existing and 21 new tests). JavaScript syntax checks passed for app and humanizer. Command Core preview smoke test returned the expected local suggestion. No new dependencies or network code were added. The tests cover protected term creation and removal, combined edits, explicit approval, bounded suggestions, unsupported locales, links, quoted text, disclosures and rejected arbitrary operations. The combined-edit test fixture was corrected after an initial failed assertion because one of its individual edits was already rejected. The final test verifies that two individually allowed edits together are rejected if they create a protected phrase. No commercial ATS, browser E2E, real applicant processing or third-party executable audit was performed for this release. Turnitout is not installed or activated; its proprietary license was reviewed and its security claims remain unverified. Browser preview and approval controls are implemented but require E2E validation. Local automatic suggestions support English only; no native-language editing quality is claimed.

## Previous 0.4.0 baseline (historical)

# Verification | 0.4.0 review

Executed 2026-12-05 in isolated authoring environment (Node 22.16.0). `npm test`: 259 passed, 0 failed. Tests include local evidence mapping, exact lexical signal and locale controls, intake, deterministic OOXML generation, bounded iteration, 60 light/dark design contrast checks, allowlisted style tokens, script fallback, HTML escaping, ATS light override, formal role restrictions, editorial flags and minimum score enforcement. These are unit and synthetic tests, not production security certification, commercial ATS evaluation or hiring predictions.

- Generated 60-family catalog with 120 previews, 28 motifs and nine role-specific fictional resume pairs. Verified all nine HTML text bodies are identical across light/dark editions.
- Rendered four one-page fictional PDF samples with WeasyPrint and checked extraction of identity and headings. AI light/dark extracted text identical. Inspected rasterized contact sheet and corrected graphic position/padding and dark page fill, then re-rendered. Four samples only; other layouts and native-script typography have not been visually verified. PDF samples are private review deliverables outside the source package. The application itself does not have a full PDF renderer.
- Reviewed source for known personal contact strings, restricted former employer project names, and secret-like text; no known applicant identifiers in the generic archive. This is a bounded check, not a guarantee that arbitrary secrets are absent.
- Manifest SHA256 and archive integrity checked on packaging.
- Upstream projects reviewed using public docs, not executed or audited in depth. Turnitout identity ambiguous among several public repos; no integration enabled. No watermark removal, detector bypass or third-party AI scoring. Local editorial findings are review-only except placeholders/accidental template branding which block reviewed export.

## Remaining gates

Browser interactive E2E and real microphone permission checks, native-language human review, actual multilingual DOCX/PDF rendering and field parsing, independent model judge, official ATS or parser comparisons, full cover letter automation, voice assistant, evidence storage/authentication and tenant isolation, live Command Core/Violet Relay/Cloudflare, actual upstream code/license/dependency audit, CI/push/deployment and independently approved public release remain unperformed. Earlier browser test was blocked by environment administrator policy. HTML language tag and fallback fonts do not translate text. Existing generator/ATS structural headings are English-first and the legacy control gate is overconservative for legitimate directional/joining characters; review-only for those inputs until script-aware release integration. Actual commercial ATS and vendor parser performance unknown. No applicant data sent externally. No user-specific resume included in source ZIP. No font binaries distributed. No background automation running.
