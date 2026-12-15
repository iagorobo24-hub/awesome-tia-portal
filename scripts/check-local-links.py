"""Check Markdown links to files and directories inside this repository.

Astro's generated Markdown has site-relative URLs. Those links are checked
against the built HTML by prototipo-astro/check-html.cjs, not as filesystem
paths. Canonical and other authored Markdown remain in this check.
"""

import os
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
PATTERN = re.compile(r"!?\[[^\]\n]*\]\(([^)\n]+)\)")
EXCLUDED_DIRS = {".git", "_plantillas", "_interno", "node_modules", ".astro", "dist"}
GENERATED_CONTENT = Path("prototipo-astro/src/content/docs")


def check_links(root: Path) -> tuple[int, list[str]]:
    root = root.resolve()
    errors = []
    checked = 0

    for directory, dirs, files in os.walk(root, followlinks=False):
        folder = Path(directory)
        dirs[:] = sorted(
            name for name in dirs
            if name not in EXCLUDED_DIRS
            and (folder / name).relative_to(root) != GENERATED_CONTENT
        )
        for name in sorted(files):
            if not name.endswith(".md"):
                continue
            document = folder / name
            content = document.read_text(encoding="utf-8-sig")
            content = re.sub(r"^```.*?^```", "", content, flags=re.MULTILINE | re.DOTALL)
            for target in PATTERN.findall(content):
                target = target.strip("<>")
                if not target or target.startswith(("#", "mailto:", "data:")):
                    continue
                if urlsplit(target).scheme or target.startswith("//"):
                    continue
                local = unquote(target.split("#", 1)[0].split("?", 1)[0])
                path = (document.parent / local).resolve()
                checked += 1
                if not path.is_relative_to(root) or not path.exists():
                    errors.append(f"{document.relative_to(root)}: {target}")

    return checked, errors


def main() -> int:
    checked, errors = check_links(ROOT)
    for error in errors:
        print(f"BROKEN: {error}")
    print(f"Checked {checked} local links; {len(errors)} broken")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
