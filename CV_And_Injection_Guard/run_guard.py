#!/usr/bin/env python3
"""Guard one posting. Usage: python3 run_guard.py <posting file> [envelope output path]"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import prompt_injection_guard as pig
if len(sys.argv) < 2:
    print(__doc__)
    raise SystemExit(2)
env = pig.guard_file(sys.argv[1])
import json
payload = json.dumps(env, indent=2, ensure_ascii=False) + "\n"
if len(sys.argv) > 2:
    Path(sys.argv[2]).write_text(payload, encoding="utf-8")
    print(f"risk_level={env['risk_level']} findings={len(env['findings'])} out={sys.argv[2]}")
else:
    sys.stdout.write(payload)
