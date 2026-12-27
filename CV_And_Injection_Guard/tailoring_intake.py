#!/usr/bin/env python3
"""
Tailoring intake for Resume Lab and Expedient Employment.

Step 1: guard the untrusted posting with prompt_injection_guard.
Step 2: write the untrusted data envelope next to the job folder.
Step 3: optionally generate a tailored CV that only uses the sanitized text,
        and only to reorder competency rows and projects.

Usage:
  python3 tailoring_intake.py <posting file> --job-dir <folder> [--cv] [--stem NAME]
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import prompt_injection_guard as pig  # noqa: E402
import cv_generator  # noqa: E402


def intake(posting: Path, job_dir: Path, make_cv: bool = False, stem: str | None = None) -> dict:
    job_dir.mkdir(parents=True, exist_ok=True)
    env = pig.guard_file(posting)
    env_path = job_dir / "posting_guard_envelope.json"
    env_path.write_text(json.dumps(env, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    safe_path = job_dir / "posting_sanitized_for_prompt.txt"
    safe_path.write_text(pig.safe_text_for_prompt(env) + "\n", encoding="utf-8")
    result = {
        "posting": str(posting),
        "envelope": str(env_path),
        "sanitized_prompt_text": str(safe_path),
        "risk_level": env["risk_level"],
        "review_required": env["review_required"],
        "findings_count": len(env["findings"]),
    }
    if make_cv:
        rec = cv_generator.generate(HERE / "specs" / "example_cv.json", job_dir, posting, stem or "Example_CV")
        result["cv_passed"] = rec["passed"]
        result["cv_pdf"] = rec["pdf_path"]
        result["cv_pages"] = rec["page_count"]
    (job_dir / "intake_result.json").write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    return result


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("posting")
    ap.add_argument("--job-dir", required=True)
    ap.add_argument("--cv", action="store_true")
    ap.add_argument("--stem")
    a = ap.parse_args()
    res = intake(Path(a.posting), Path(a.job_dir), a.cv, a.stem)
    print(json.dumps(res, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
