#!/usr/bin/env python3
"""
Comprobación de regresión R01: detecta plantillas Astro con frontmatter
malformado (falta el delimitador de cierre `---`).

Comprueba:
1. Todos los archivos .astro del prototipo tienen exactamente dos
   delimitadores `---` (abertura y cierre del frontmatter).
2. Detecta deliberadamente una plantilla malformada en un fixture aislado
   (directorio temporal, no afecta al código real).

Uso:
    python3 scripts/test-astro-frontmatter-regression.py
"""
from __future__ import annotations

import shutil
import sys
import tempfile
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
PROTO_PAGES = REPO / "prototipo-astro" / "src" / "pages"
PROTO_COMPONENTS = REPO / "prototipo-astro" / "src" / "components"
PROTO_LAYOUTS = REPO / "prototipo-astro" / "src" / "layouts"


def count_delimiters(text: str) -> int:
    return sum(1 for line in text.splitlines() if line.strip() == "---")


def check_astro_files() -> list[str]:
    """Devuelve lista de archivos .astro con un numero de delimitadores != 2."""
    bad: list[str] = []
    for root in (PROTO_PAGES, PROTO_COMPONENTS, PROTO_LAYOUTS):
        if not root.is_dir():
            continue
        for f in sorted(root.rglob("*.astro")):
            try:
                text = f.read_text(encoding="utf-8", errors="replace")
            except OSError:
                bad.append(str(f))
                continue
            if count_delimiters(text) != 2:
                bad.append(str(f.relative_to(REPO)))
    return bad


def check_malformed_fixture() -> bool:
    """
    Crea un fixture aislado con un .astro malformado (solo un delimitador)
    y verifica que el detector lo identifica. El fixture se borra al final.
    """
    tmp = Path(tempfile.mkdtemp(prefix="astro-fixture-"))
    try:
        bad = tmp / "malformed.astro"
        bad.write_text(
            "---\nimport BaseLayout from '../layouts/BaseLayout.astro';<BaseLayout title=\"X\">\n<p>sin cierre</p>\n",
            encoding="utf-8",
        )
        n = count_delimiters(bad.read_text(encoding="utf-8"))
        return n != 2  # debe detectarse como malformado
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main() -> int:
    bad = check_astro_files()
    fixture_ok = check_malformed_fixture()

    print("=== Comprobacion de regresion R01 (frontmatter Astro) ===")
    if bad:
        print(f"ARCHIVOS MALFORMADOS ({len(bad)}):")
        for b in bad:
            print(f"  - {b}")
    else:
        print("Todos los archivos .astro tienen frontmatter bien formado (2 delimitadores).")

    print(f"Fixture aislado malformado: {'DETECTADO' if fixture_ok else 'NO DETECTADO'}")

    if bad or not fixture_ok:
        print("\nRESULTADO: FALLO")
        return 1
    print("\nRESULTADO: OK")
    return 0


if __name__ == "__main__":
    sys.exit(main())
