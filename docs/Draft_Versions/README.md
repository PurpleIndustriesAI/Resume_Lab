# Private draft versions

Model: Astra, OpenAI assistant, exact served variant unavailable. Category: resume editing and source version control. Tags: structured sections, private backup, version history, review, deterministic preview, Qwen.

Reactive Resume documents named versions, explicit edit review, modular sections and private backup separately from public output. RenderCV documents structured source and reproducible rendering. This Resume Lab feature uses those concepts in a cleanroom implementation. No upstream code, images, layouts or template names copied.

Open Draft versions from Design atelier or visit the local draft versions page. Create and reorder sections, hide any section from visible preview, and explicitly save named versions. Compare a selected version with the current draft, restore it after confirmation or remove it explicitly. Download a private JSON backup only if desired. The exact canonical, readable JSON import accepts backups produced by this page; other formats remain the existing intake workflow. Hidden sections and saved versions stay in the private backup. No automatic persistence, cloud sharing, application output or evidence approval.

The schema has stable document and section IDs, monotonic local revisions, an explicit purpose, and timestamps from the local clock. It is suitable for private text based version review. Do not commit a real resume, contact details, hidden notes or evidence to a public or technical repository. Keep private JSON in an owner controlled local vault or explicitly approved private version store. A canonical file hash identifies exact source bytes, not factual truth. Restore never carries approval state. Before final delivery, transfer only intended reviewed visible text into the existing editor and repeat evidence, extraction, confidentiality and actual layout review.

The renderer boundary remains unchanged. For reproducible final rendering, a future reviewed integration should bind exact draft bytes, approved evidence and role, template ID and version, layout options, renderer version, output digest and independent extraction/layout receipts. Neither preview nor saved version establishes an ATS score. Existing human approval and export controls are untouched.

Capacity: 20 sections, 20 saved versions, up to 1 MB total backup. Explicit removal or a new private backup is available; no silent eviction. The runtime validator is stricter than the descriptive JSON Schema; it checks unique IDs, ordered revisions, exact document ownership, canonical timestamps and UTF8 input, prohibited invisible controls and exact canonical format. No raw credential fields, external resources or browser storage are needed. Browser extensions, OS memory, downloaded files and user clipboard actions remain outside application control.

## Upstream concepts

* [Reactive Resume source](https://github.com/reactive-resume/reactive-resume/tree/d7c902319476e79859281678d5dfef2f4325ede7), MIT license verified, Amruth Pillai. [Official documentation](https://docs.rxresu.me/getting-started) and [export guidance](https://github.com/reactive-resume/reactive-resume/blob/main/docs/guides/exporting-your-resume.mdx).
* [RenderCV source](https://github.com/rendercv/rendercv/tree/d7414127c931a3b6095017bcf95e44d0e61798bd), MIT license verified, Sina Atalay and contributors. [Structured source guidance](https://docs.rendercv.com/user_guide/yaml_input_structure/) and [version specific schema](https://docs.rendercv.com/developer_guide/json_schema/).

See [index](INDEX.md), [Qwen procedure](QWEN.md), [schema](../../schemas/draft-versions.schema.json) and [knowledge map](MIND_MAP.md). This feature does not modify the active prose repair, renderer or approved release pipeline.
