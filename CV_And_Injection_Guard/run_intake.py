#!/usr/bin/env python3
"""Guard a posting and build a tailored CV. Usage: python3 run_intake.py <posting file> <job folder> [cv file stem]"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import json
import tailoring_intake
if len(sys.argv) < 3:
    print(__doc__)
    raise SystemExit(2)
stem = sys.argv[3] if len(sys.argv) > 3 else None
print(json.dumps(tailoring_intake.intake(Path(sys.argv[1]), Path(sys.argv[2]), True, stem), indent=2))
