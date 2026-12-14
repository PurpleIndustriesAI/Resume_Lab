# Delivery roadmap and release gates

All work after upload requires separate owner authorization. Estimates are effort ranges for a qualified developer, not commitments. Actual dependencies, budget and environment unknown.

| Stage | Work | Exit evidence | Estimated effort |
|---|---|---|---|
| 0 | Upload generic ZIP source via Freechain | verified remote SHA and no sensitive files | 0.5–1 day |
| 1 | Protected static prototype staging, actual browser/voice/docx tests | access denial, rendering, extraction, mobile, no exfiltration, rollback | 1–3 days |
| 2 | Evidence schema/CRUD, source intake, isolated PDF/DOCX parser, conflict review, import/export/deletion | cross-tenant tests; malicious files rejected; source hashes | 1–2 weeks |
| 3 | Requirement extraction, exact/Boolean/semantic matching, independent judge, model gateway adapter | synthetic gold dataset; no fabricated claims; gate tests; budget control | 2–4 weeks |
| 4 | High-quality generation, templates, PDF/DOCX renderer, cover letters, private package | rendered pages checked; extraction parity; human quality review | 1–3 weeks |
| 5 | Command Core registration, approved Violet Relay identity and service integration | scope, identity, retries, cancellation, idempotency, policy/audit tests | 1–3 weeks |
| 6 | Voice conversational UX, on-device, optional approved streaming | mic permissions, transcript, interruption, data controls, real device testing | 2–4 weeks |
| 7 | Controlled pilot and security review | threat model, independent review, recovery, privacy, opt-in outcome evaluation | 2–4 weeks |

Run work in feature branches, review each diff, do not use real data in CI. No automatic merge/deploy, no billing, no account writes without explicit permission. Maintain backlog, versioned scoring rubric and research references. Every release includes changelog, regression results, limitations, dependency review and rollback. Performance targets: interactive local actions <200 ms at typical size (measure), exports <2 s for typical two-page doc, model requests cancellable, no silent retries or progress claims. Establish actual baselines before setting SLOs. Paid services require cost estimate and budget approval.
