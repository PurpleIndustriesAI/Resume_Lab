#!/usr/bin/env python3
"""
Curriculum Vitae (CV) generator for Resume Lab and Expedient Employment.

A CV here is the multi page, comprehensive record of a candidate's professional
experience, projects, competencies, certifications, training, and education. It is
distinct from the two page tailored resume.

The committed spec is specs/example_cv.json. It is a fictional example fixture.
Keep a real candidate spec outside the repository.

Rules enforced on every CV:
  * Contact links come from the spec. The generator does not hardcode a person.
  * Python is allowed on a CV.
  * Do not list C, C++, C#, or .NET.
  * Do not claim an earned bachelor degree.
  * List law enforcement items as training only.
  * AM and PM written without periods.
  * Zero dash characters in generated text.
  * Original vector header graphics only, never a company logo.
  * Optional required phrases can be listed in the spec under required_text.

Optional tailoring: pass a job posting. It is first run through
prompt_injection_guard, and only the sanitized text is used, only to reorder
competency rows and projects by keyword overlap. No posting text is copied into
the CV, so injected instructions can never reach the document.

Outputs: HTML, PDF, PNG page previews, and a verification JSON produced with two
independent extractors (pdftotext and pypdf).
"""

from __future__ import annotations

import argparse
import copy
import html
import os
import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import quote

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import prompt_injection_guard as pig  # noqa: E402

RENDER_PYTHON = Path(os.environ["CV_RENDER_PYTHON"]) if os.environ.get("CV_RENDER_PYTHON") else None

DASH_CHARS = ["-", "\u2010", "\u2011", "\u2012", "\u2013", "\u2014", "\u2015", "\u2212", "\ufe58", "\ufe63", "\uff0d"]

EXCLUDED_PATTERNS = [
    (r"\bc\+\+", "C++"),
    (r"c#", "C#"),
    (r"\.net\b", ".NET"),
    (r"\bdotnet\b", ".NET"),
    (r"(?:\blanguage\s+c\b|\bc\s+language\b|\bwritten\s+in\s+c\b|\bprogrammed\s+in\s+c\b|(?:^|[,;/|])\s*c\s*(?:$|[,;/|]))", "C"),
    (r"\bbachelor(?:'s)?\b", "Bachelor degree claim"),
    (r"\bgraduated\b", "Graduated claim"),
    (r"\bdegree\s+(?:earned|completed|awarded)\b", "Earned degree claim"),
    (r"\bearned\s+(?:a|an|the)?\s*(?:b\.s\.|degree)", "Earned degree claim"),
    (r"\bpolice officer\b", "Police officer claim"),
    (r"\bsworn officer\b", "Sworn officer claim"),
    (r"\bactive officer license\b", "Active officer license claim"),
    (r"\b[ap]\.\s?m\.", "AM or PM with periods"),
]

DEFAULT_SPEC = HERE / "specs" / "example_cv.json"

# Original vector header motifs. Pure geometry, no text, no logo, wordmark, or trademark.
MOTIFS: dict[str, dict[str, str]] = {
    "master_cv": {
        "description": "Deep violet header band with original concentric arc and circuit node vector geometry on the right. No logo.",
        "svg": (
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 170" preserveAspectRatio="none">'
            '<rect x="0" y="0" width="760" height="170" fill="#2B1D5C"/>'
            '<circle cx="720" cy="10" r="120" fill="none" stroke="#6D5FD1" stroke-width="10" opacity="0.55"/>'
            '<circle cx="720" cy="10" r="92" fill="none" stroke="#8B7FE0" stroke-width="2" opacity="0.6"/>'
            '<circle cx="720" cy="10" r="66" fill="none" stroke="#B7AEF2" stroke-width="1.2" opacity="0.55"/>'
            '<g stroke="#9C90EA" stroke-width="1.1" opacity="0.55" fill="none">'
            '<path d="M470 140 H560 V118 H610 V140 H690"/>'
            '<path d="M500 30 H540 V52 H590"/>'
            '</g>'
            '<g fill="#C9C2F7" opacity="0.75">'
            '<circle cx="560" cy="118" r="3"/><circle cx="610" cy="118" r="3"/><circle cx="540" cy="52" r="3"/>'
            '</g>'
            '<rect x="0" y="166" width="760" height="4" fill="#8B7FE0"/>'
            '</svg>'
        ),
    },
}



def profile_url(value: str) -> str:
    text = str(value or "").strip()
    if not text:
        return ""
    if text.startswith("http://") or text.startswith("https://"):
        return text
    return "https://" + text.lstrip("/")


def expected_links(spec: dict[str, Any]) -> set[str]:
    contact = spec.get("contact") or {}
    links = set()
    email = str(contact.get("email") or "").strip()
    if email:
        links.add("mailto:" + email)
    for key in ("github", "linkedin"):
        url = profile_url(contact.get(key, ""))
        if url:
            links.add(url)
    return links


def esc(text: str) -> str:
    return html.escape(str(text), quote=True)


def find_dashes(text: str) -> list[dict[str, Any]]:
    hits = []
    for ch in DASH_CHARS:
        for m in re.finditer(re.escape(ch), text):
            s = max(0, m.start() - 25)
            e = min(len(text), m.end() + 25)
            hits.append({"codepoint": "U+%04X" % ord(ch), "context": text[s:e].replace("\n", " ")})
    return hits


def find_excluded(text: str) -> list[dict[str, str]]:
    hits = []
    for pat, label in EXCLUDED_PATTERNS:
        for m in re.finditer(pat, text, flags=re.IGNORECASE):
            s = max(0, m.start() - 20)
            e = min(len(text), m.end() + 20)
            hits.append({"rule": label, "match": m.group(0), "context": text[s:e].replace("\n", " ")})
    # "B.S." is allowed only inside the approved program wording.
    approved = "B.S. Cybersecurity and Information Assurance program"
    for m in re.finditer(r"\bb\.s\.", text, flags=re.IGNORECASE):
        window = text[m.start(): m.start() + len(approved)]
        if window.lower() != approved.lower():
            hits.append({"rule": "B.S. outside approved program wording", "match": m.group(0), "context": text[max(0, m.start() - 20): m.end() + 40].replace("\n", " ")})
    return hits


def visible_html_text(html_str: str) -> str:
    no_style = re.sub(r"<style\b.*?</style>", " ", html_str, flags=re.DOTALL | re.IGNORECASE)
    no_svg = re.sub(r"<svg\b.*?</svg>", " ", no_style, flags=re.DOTALL | re.IGNORECASE)
    txt = re.sub(r"<[^>]+>", " ", no_svg)
    return html.unescape(txt)


def spec_strings(obj: Any) -> list[str]:
    out: list[str] = []
    if isinstance(obj, str):
        out.append(obj)
    elif isinstance(obj, dict):
        for v in obj.values():
            out.extend(spec_strings(v))
    elif isinstance(obj, list):
        for v in obj:
            out.extend(spec_strings(v))
    return out


STOPWORDS = set("the and for with from that this will your you our are have has into their they them about role work team teams using use able years year experience required preferred plus including such other more than also all any can job position candidate candidates who what when where which while been being over per via new across well strong ability skills skill knowledge understanding etc".split())


def _tokens(text: str) -> set[str]:
    return {t for t in re.findall(r"[a-z0-9][a-z0-9+#.]*", text.lower()) if len(t) > 2 and t not in STOPWORDS}


def tailor_spec(spec: dict[str, Any], posting_raw: str, source: str = "posting") -> tuple[dict[str, Any], dict[str, Any]]:
    """Reorder competencies and projects by overlap with the guarded posting text."""
    envelope = pig.guard(posting_raw, source=source)
    job_tokens = _tokens(envelope["sanitized_text"])
    new_spec = copy.deepcopy(spec)

    def score(item: dict[str, Any]) -> int:
        text = " ".join(spec_strings(item))
        return len(_tokens(text) & job_tokens)

    order_report: dict[str, Any] = {}
    for key in ("core_competencies", "projects"):
        items = new_spec.get(key, [])
        ranked = sorted(enumerate(items), key=lambda p: (-score(p[1]), p[0]))
        new_spec[key] = [it for _, it in ranked]
        order_report[key] = [{"title": it.get("label") or it.get("title"), "overlap": score(it)} for it in new_spec[key]]
    tailoring = {
        "guard_risk_level": envelope["risk_level"],
        "guard_findings_count": len(envelope["findings"]),
        "guard_review_required": envelope["review_required"],
        "method": "Stable reorder of competency rows and projects by keyword overlap with sanitized posting text. No posting text copied into the CV.",
        "order": order_report,
    }
    return new_spec, {"envelope": envelope, "tailoring": tailoring}


def _rows(items: list[dict[str, str]], cls: str) -> str:
    return "\n".join(
        f'<div class="{cls}"><span class="lbl">{esc(i["label"])}:</span> {esc(i["value"])}</div>' for i in items
    )


def _blocks(items: list[dict[str, Any]], with_meta: bool) -> str:
    parts = []
    for it in items:
        bullets = "".join(f"<li>{esc(b)}</li>" for b in it.get("bullets", []))
        meta = f'<div class="meta">{esc(it["meta"])}</div>' if with_meta and it.get("meta") else ""
        parts.append(
            f'<div class="block"><div class="item">{esc(it["title"])}</div>{meta}'
            f'<ul class="bullets">{bullets}</ul></div>'
        )
    return "\n".join(parts)


def build_html(spec: dict[str, Any]) -> str:
    motif = MOTIFS.get(spec.get("motif", "master_cv"), MOTIFS["master_cv"])
    uri = "data:image/svg+xml," + quote(motif["svg"], safe="")
    c = spec["contact"]
    profile = "".join(f'<p class="profile">{esc(p)}</p>' for p in spec["profile"])
    education = "".join(f'<div class="plain">{esc(e)}</div>' for e in spec["education"])
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{esc(spec["pdf_title"])}</title>
<style>
  @page {{
    size: letter;
    margin: 0.55in 0.62in 0.55in 0.62in;
    @bottom-left {{
      content: "{esc(spec["name"])} | Curriculum Vitae";
      font-family: "Arial", "Liberation Sans", sans-serif;
      font-size: 8pt;
      color: #6B6485;
    }}
    @bottom-right {{
      content: "Page " counter(page) " of " counter(pages);
      font-family: "Arial", "Liberation Sans", sans-serif;
      font-size: 8pt;
      color: #6B6485;
    }}
  }}
  @page :first {{ margin-top: 0; }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    font-family: "Arial", "Liberation Sans", sans-serif;
    font-size: 9.6pt;
    line-height: 1.38;
    color: #1F1B2E;
    hyphens: none;
  }}
  header.hero {{
    margin: 0 -0.62in 12pt -0.62in;
    padding: 30pt 0.62in 22pt 0.62in;
    background-image: url("{uri}");
    background-repeat: no-repeat;
    background-size: 100% 100%;
    color: #FFFFFF;
  }}
  .doc-label {{
    font-size: 9pt;
        text-transform: uppercase;
    color: #CFC8FA;
    margin-bottom: 3pt;
  }}
  h1 {{ font-size: 25pt; font-weight: 700; line-height: 1.1; }}
  .headline {{ font-size: 10.6pt; color: #E6E2FF; margin-top: 4pt; max-width: 5.6in; }}
  .contact {{ font-size: 9.2pt; margin-top: 7pt; color: #FFFFFF; }}
  .contact a {{ color: #FFFFFF; text-decoration: none; }}
  h2 {{
    font-size: 11pt;
    color: #2B1D5C;
    text-transform: uppercase;
    letter-spacing: 0.8pt;
    border-bottom: 1.2pt solid #CFC8FA;
    padding-bottom: 2pt;
    margin: 11pt 0 5pt 0;
    break-after: avoid;
  }}
  p.profile {{ margin-bottom: 4pt; }}
  .block {{ margin-bottom: 6.5pt; break-inside: avoid; }}
  .item {{ font-weight: 700; color: #241A4D; }}
  .meta {{ color: #554E70; font-size: 9pt; margin-bottom: 1pt; }}
  ul.bullets {{ margin: 1pt 0 0 13pt; }}
  ul.bullets li {{ margin-bottom: 1.4pt; }}
  .row {{ margin-bottom: 2.4pt; break-inside: avoid; }}
  .lbl {{ font-weight: 700; color: #241A4D; }}
  .plain {{ margin-bottom: 2pt; }}
  .two-col {{ column-count: 1; }}
</style>
</head>
<body>
<header class="hero">
  <div class="doc-label">{esc(spec.get("document_label", "Curriculum Vitae"))}</div>
  <h1>{esc(spec["name"])}</h1>
  <div class="headline">{esc(spec["headline"])}</div>
  <div class="contact">{esc(spec["location_line"])}<br>
    <a href="mailto:{esc(c["email"])}">{esc(c["email"])}</a> | <a href="{esc(profile_url(c.get("github", "")))}">{esc(c.get("github", ""))}</a> | <a href="{esc(profile_url(c.get("linkedin", "")))}">{esc(c.get("linkedin", ""))}</a>
  </div>
</header>

<h2>Professional Profile</h2>
{profile}

<h2>Core Competencies</h2>
{_rows(spec["core_competencies"], "row")}

<h2>Professional Experience</h2>
{_blocks(spec["experience"], True)}

<h2>Selected Engineering Projects</h2>
{_blocks(spec["projects"], False)}

<h2>Systems and Equipment</h2>
{_rows(spec.get("systems_and_equipment", []), "row")}

<h2>Certifications</h2>
{_rows(spec["certifications"], "row")}

<h2>Technical and Professional Training</h2>
{_rows(spec["training"], "row")}

<h2>Education</h2>
{education}

<h2>Languages and Mobility</h2>
<div class="plain">{esc(spec["languages"])}</div>
<div class="plain">{esc(spec["mobility"])}</div>
</body>
</html>
"""


def render_pdf(html_path: Path, pdf_path: Path) -> None:
    try:
        import weasyprint  # type: ignore
    except ImportError:
        if not os.environ.get("CV_RENDER_CHILD") and RENDER_PYTHON is not None and RENDER_PYTHON.exists():
            subprocess.check_call([str(RENDER_PYTHON), str(Path(__file__).resolve()), "--render-only", str(html_path), str(pdf_path)], env={**os.environ, "CV_RENDER_CHILD": "1"})
            return
        raise
    weasyprint.HTML(filename=str(html_path)).write_pdf(str(pdf_path))


def verify(pdf_path: Path, html_path: Path, spec: dict[str, Any], pngs: list[Path]) -> dict[str, Any]:
    from pypdf import PdfReader

    layout_txt = subprocess.check_output(["pdftotext", "-layout", str(pdf_path), "-"], text=True)
    raw_txt = subprocess.check_output(["pdftotext", "-raw", str(pdf_path), "-"], text=True)
    reader = PdfReader(str(pdf_path))
    pypdf_pages = [p.extract_text() or "" for p in reader.pages]
    pypdf_txt = "\n\n".join(pypdf_pages)
    page_count = len(reader.pages)

    links: list[str] = []
    for p in reader.pages:
        for a in p.get("/Annots") or []:
            obj = a.get_object()
            act = obj.get("/A")
            if act and "/URI" in act:
                links.append(str(act["/URI"]))
    meta = {k: str(v) for k, v in (reader.metadata or {}).items()}
    html_str = html_path.read_text(encoding="utf-8")
    html_text = visible_html_text(html_str)
    spec_text = "\n".join(spec_strings({k: v for k, v in spec.items() if k != "motif"}))

    extractors = {
        "pdftotext_layout": layout_txt,
        "pdftotext_raw": raw_txt,
        "pypdf": pypdf_txt,
    }
    first_lines = {k: (v.lstrip().splitlines()[0].strip() if v.strip() else "") for k, v in extractors.items()}
    # The document label sits above the name in the header, so accept the label or the name first.
    reading_order_ok = all(
        (fl.startswith(str(spec.get("name", ""))) or fl.upper().startswith("CURRICULUM VITAE")) and str(spec.get("contact", {}).get("email", "")) in v[:700]
        for (k, v), fl in zip(extractors.items(), first_lines.values())
    )

    all_pdf_text = layout_txt + "\n" + raw_txt + "\n" + pypdf_txt
    dashes = {
        "pdftotext_layout": find_dashes(layout_txt),
        "pdftotext_raw": find_dashes(raw_txt),
        "pypdf": find_dashes(pypdf_txt),
        "html_visible_text": find_dashes(html_text),
        "spec_text": find_dashes(spec_text),
        "metadata": find_dashes(" ".join(meta.values())),
    }
    excluded = {
        "pdf_all_extractors": find_excluded(all_pdf_text + "\n" + " ".join(meta.values()) + "\n" + " ".join(links)),
        "html_visible_text": find_excluded(html_text),
        "spec_text": find_excluded(spec_text),
    }
    required_items = list(spec.get("required_text") or [])
    for item in (spec.get("name"), spec.get("contact", {}).get("email"), "Curriculum Vitae"):
        if item and item not in required_items:
            required_items.append(item)
    required = {r: all(r in v for v in extractors.values()) for r in required_items}
    forbidden_date = "December 2025 to present" in all_pdf_text
    links_ok = set(links) == expected_links(spec)

    # Layout checks: each page should carry a reasonable amount of text.
    page_chars_layout = [len(p.strip()) for p in subprocess.check_output(["pdftotext", "-layout", str(pdf_path), "-"], text=True).split("\f") if p.strip()]
    sparse_pages = [i + 1 for i, n in enumerate(page_chars_layout) if n < 900]

    # Cross parser agreement: every experience title appears in both extractors.
    titles = [e["title"] for e in spec["experience"]]
    norm = lambda s: re.sub(r"\s+", " ", s)
    titles_missing = {
        k: [t for t in titles if norm(t) not in norm(v)] for k, v in extractors.items()
    }

    passed = (
        page_count >= 3
        and reading_order_ok
        and links_ok
        and all(len(v) == 0 for v in dashes.values())
        and all(len(v) == 0 for v in excluded.values())
        and all(required.values())
        and not forbidden_date
        and not sparse_pages
        and all(len(v) == 0 for v in titles_missing.values())
        and len(pngs) == page_count
    )
    return {
        "verified_at_utc": datetime.now(timezone.utc).isoformat(),
        "document_type": "curriculum_vitae",
        "file_stem": spec["file_stem"],
        "passed": passed,
        "pdf_path": str(pdf_path),
        "html_path": str(html_path),
        "png_previews": [str(p) for p in pngs],
        "page_count": page_count,
        "page_count_rule": "CV is multi page and comprehensive (3 or more pages), distinct from the 2 page resume",
        "page_chars_pdftotext_layout": page_chars_layout,
        "sparse_pages": sparse_pages,
        "extractors": {k: {"chars": len(v), "first_line": first_lines[k]} for k, v in extractors.items()},
        "reading_order_ok": reading_order_ok,
        "links": sorted(set(links)),
        "links_exact_match": links_ok,
        "metadata": meta,
        "required_text_present_in_all_extractors": required,
        "forbidden_start_date_found": forbidden_date,
        "dash_hits": {k: len(v) for k, v in dashes.items()},
        "dash_details": {k: v for k, v in dashes.items() if v},
        "excluded_term_hits": {k: len(v) for k, v in excluded.items()},
        "excluded_term_details": {k: v for k, v in excluded.items() if v},
        "experience_titles_missing_by_extractor": titles_missing,
        "motif": spec.get("motif", "master_cv"),
        "motif_description": MOTIFS.get(spec.get("motif", "master_cv"), MOTIFS["master_cv"])["description"],
        "company_logo_used": False,
        "caveat": "Internal two parser text extraction and rule verification only; not a claim of commercial ATS acceptance.",
    }


def generate(spec_path: Path, out_dir: Path, posting_path: Path | None = None, file_stem: str | None = None) -> dict[str, Any]:
    spec = json.loads(Path(spec_path).read_text(encoding="utf-8"))
    tailoring_info = None
    if posting_path is not None:
        raw = Path(posting_path).read_text(encoding="utf-8", errors="replace")
        spec, tailoring_info = tailor_spec(spec, raw, source=Path(posting_path).name)
    if file_stem:
        spec["file_stem"] = file_stem
    out_dir.mkdir(parents=True, exist_ok=True)
    stem = spec["file_stem"]
    html_path = out_dir / f"{stem}.html"
    pdf_path = out_dir / f"{stem}.pdf"
    html_path.write_text(build_html(spec), encoding="utf-8")
    render_pdf(html_path, pdf_path)
    for old in list(out_dir.glob(f"{stem}_page-*.png")) + list(out_dir.glob(f"{stem}_page_*.png")):
        old.unlink()
    subprocess.check_call(["pdftoppm", "-png", "-r", "110", str(pdf_path), str(out_dir / f"{stem}_page")])
    for raw_png in sorted(out_dir.glob(f"{stem}_page-*.png")):
        raw_png.rename(raw_png.with_name(raw_png.name.replace("_page-", "_page_")))
    pngs = sorted(out_dir.glob(f"{stem}_page_*.png"))
    receipt = verify(pdf_path, html_path, spec, pngs)
    if tailoring_info:
        env_path = out_dir / f"{stem}_posting_guard_envelope.json"
        env_path.write_text(json.dumps(tailoring_info["envelope"], indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        receipt["tailoring"] = tailoring_info["tailoring"]
        receipt["posting_guard_envelope"] = str(env_path)
    (out_dir / f"{stem}_verification.json").write_text(json.dumps(receipt, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return receipt


def main(argv: list[str] | None = None) -> int:
    argv = list(sys.argv[1:] if argv is None else argv)
    if argv[:1] == ["--render-only"]:
        import weasyprint  # type: ignore
        weasyprint.HTML(filename=argv[1]).write_pdf(argv[2])
        return 0
    ap = argparse.ArgumentParser(description="Generate and verify a Curriculum Vitae.")
    ap.add_argument("--spec", default=str(DEFAULT_SPEC))
    ap.add_argument("--out", default=str(HERE / "output"))
    ap.add_argument("--posting", help="Optional job posting (text or HTML). Guarded before use, used only to reorder sections.")
    ap.add_argument("--stem", help="Override output file stem")
    args = ap.parse_args(argv)
    rec = generate(Path(args.spec), Path(args.out), Path(args.posting) if args.posting else None, args.stem)
    print(json.dumps({k: rec[k] for k in ("passed", "page_count", "dash_hits", "excluded_term_hits", "reading_order_ok", "links_exact_match", "sparse_pages")}, indent=2))
    return 0 if rec["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
