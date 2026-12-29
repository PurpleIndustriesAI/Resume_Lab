# Qwen 4 35B implementation and review

1. Read [the engine](../../public/engine.mjs), [method](../GENERATION-AND-ATS.md), and [fixture tests](../../tests/requirement-duplicate-score.test.mjs).
2. Preserve exact existing wording normalization and current priority/evidence schema. Do not infer equivalent qualifications or merge merely similar words. Compare exact evidence ID sets; conflicting rows hold until actual source review resolves them.
3. Retain original requirement and evidence rows and all reviewed data. A duplicate is one scoring entry with explicit traceability, not deletion. Preserve mandatory and existing extraction, confidentiality, editorial and human approval gates.
4. Run the ordinary fictional engine tests and duplicate score regression through Node. Verify repeated supported and unsupported terms, input reversal, normalization, link order, conflict, distinct wording and unchanged generation. Verify the UI displays null as incomplete and reviewed document export remains disabled when not approved. Verify CLI output preserves the report. No actual applicant records, provider accounts or applications.
5. Keep package/engine identity unchanged for source review; perform separately approved native acceptance before claiming an installed correction. Local score is advisory only.

Model: Astra, OpenAI assistant; served build unavailable.
