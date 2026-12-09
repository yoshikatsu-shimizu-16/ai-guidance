"""Rebuild the downloadable workshop ZIP from its versioned source files."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

source = Path(__file__).resolve().parent
output = source.parents[1] / "docs/downloads/harness-workshop.zip"
prefix = "harness-workshop"

files = {
    "A/search.mjs": (source / "search.mjs").read_bytes(),
    "B/AGENTS.md": (source / "AGENTS.md").read_bytes(),
    "B/CLAUDE.md": b"@AGENTS.md\n",
    "B/GEMINI.md": b"@./AGENTS.md\n",
    "B/search.mjs": (source / "search.mjs").read_bytes(),
    "B/search-cases.mjs": (source / "search-cases.mjs").read_bytes(),
    "B/search.test.mjs": (source / "search.test.mjs").read_bytes(),
    "search-cases.mjs": (source / "search-cases.mjs").read_bytes(),
    "verify.mjs": (source / "verify.mjs").read_bytes(),
}

output.parent.mkdir(parents=True, exist_ok=True)
with ZipFile(output, "w") as archive:
    for name, content in sorted(files.items()):
        entry = ZipInfo(f"{prefix}/{name}")
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, content, compress_type=ZIP_DEFLATED)
