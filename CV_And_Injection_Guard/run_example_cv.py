#!/usr/bin/env python3
"""Generate and verify the example CV. Usage: python3 run_example_cv.py"""
import sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import cv_generator
raise SystemExit(cv_generator.main(["--spec", str(HERE / "specs" / "example_cv.json"), "--out", str(HERE / "output")]))
