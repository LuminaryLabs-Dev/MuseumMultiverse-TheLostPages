#!/usr/bin/env python3
"""Restore only the locked assets from an authorized internal R06 ZIP."""
import hashlib, json, sys, zipfile
from pathlib import Path
root = Path(__file__).resolve().parent
lock = json.loads((root / "comic-asset-lock.json").read_text())
if len(sys.argv) != 2:
    raise SystemExit("Usage: python3 hydrate-comic.py /path/to/Lost_Pages_R06_Vertical_Comic_Candidate.zip")
archive = Path(sys.argv[1]).resolve(strict=True)
if hashlib.sha256(archive.read_bytes()).hexdigest() != lock["packageSha256"]:
    raise SystemExit("Archive SHA-256 does not match approved internal candidate")
# Verify all bytes and destination paths before writing any file.
verified = []
with zipfile.ZipFile(archive) as z:
    for rel, expected in lock["files"].items():
        path = root / "lostpages" / rel
        if not path.resolve().is_relative_to(root / "lostpages") or any(p.is_symlink() for p in [path, *path.parents] if p != root.parent):
            raise SystemExit("Unsafe destination: " + rel)
        b = z.read("candidate/lostpages/" + rel)
        if len(b) != expected["bytes"] or hashlib.sha256(b).hexdigest() != expected["sha256"]:
            raise SystemExit("Asset digest mismatch: " + rel)
        if path.exists() and (not path.is_file() or path.read_bytes() != b):
            raise SystemExit("Refusing to replace differing asset: " + rel)
        verified.append((path, b))
for path, b in verified:
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("xb") as f:
            f.write(b)
print(f"Restored or verified {len(verified)} locked assets; no publication performed.")
