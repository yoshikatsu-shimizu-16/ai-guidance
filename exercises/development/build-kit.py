"""Build the AI development workshop ZIP from versioned teaching files."""

from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

source = Path(__file__).resolve().parent
output = source.parents[1] / "docs/downloads/ai-development-workshop.zip"
prefix = "ai-development-workshop"
app_files = [
    "AGENTS.md",
    "change-request.md",
    "demo.mjs",
    "review.md",
    "search-cases.mjs",
    "search-service.mjs",
    "search.mjs",
    "search.test.mjs",
]
reference_files = ["search-cases.mjs", "search-service.mjs", "search.mjs", "search.test.mjs", "verify.mjs"]
files = {
    **{f"app/{name}": (source / name).read_bytes() for name in app_files},
    **{f"baseline/{name}": (source / name).read_bytes() for name in reference_files},
    "app/CLAUDE.md": b"@AGENTS.md\n",
    "app/GEMINI.md": b"@./AGENTS.md\n",
}

output.parent.mkdir(parents=True, exist_ok=True)
with ZipFile(output, "w") as archive:
    for name, content in sorted(files.items()):
        entry = ZipInfo(f"{prefix}/{name}")
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, content, compress_type=ZIP_DEFLATED)
