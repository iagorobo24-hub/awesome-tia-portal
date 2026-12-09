#!/usr/bin/env python3
"""Falla si un README de recurso pide un archivo que no está en su carpeta.

Comprueba dos cosas, sin juzgar el contenido técnico del recurso:

1. Todo nombre de archivo citado en el README (entre comillas invertidas o como
   enlace relativo) existe de verdad en esa carpeta.
2. Ningún README pide descargar un archivo cuando la carpeta no tiene ningún
   artefacto (.xml, .scl, .zip...).
"""
from __future__ import annotations

from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
CATEGORIES = (
    "tipos-de-datos",
    "bloques-de-funcion",
    "bloques-de-organizacion",
    "hmi",
    "plantillas-de-proyecto",
)
EXTENSIONS = (
    "xml",
    "scl",
    "s7dcl",
    "zip",
    "zap20",
    "ap20",
    "csv",
    "json",
    "pdf",
    "png",
    "jpg",
    "svg",
)
_EXT = "|".join(EXTENSIONS)
# Solo nombres sueltos: una referencia con carpeta (assets/x.png) no se comprueba aquí.
BACKTICK_REF = re.compile(r"`([^`/\s]+\.(?:" + _EXT + r"))`", re.IGNORECASE)
LINK_REF = re.compile(r"\]\(([^)/\s]+\.(?:" + _EXT + r"))\)", re.IGNORECASE)
# Nombres de archivo del propio entorno TIA que se citan como diagnóstico, no como
# artefacto del repositorio.
ALLOWED_REFERENCES = {"Settings.xml"}
DOWNLOAD = re.compile(r"descarga(?:r)?\s+(?:el\s+archivo|`)", re.IGNORECASE)


def referenced_files(text: str) -> set[str]:
    return {m.group(1) for m in BACKTICK_REF.finditer(text)} | {
        m.group(1) for m in LINK_REF.finditer(text)
    }


def main() -> int:
    errors: list[str] = []
    checked = 0
    for category in CATEGORIES:
        directory = ROOT / category
        if not directory.is_dir():
            errors.append(f"Falta categoría: {category}")
            continue
        for resource in sorted(path for path in directory.iterdir() if path.is_dir()):
            readme = resource / "README.md"
            if not readme.is_file():
                errors.append(f"Falta README: {resource.relative_to(ROOT).as_posix()}")
                continue
            folder = resource.relative_to(ROOT).as_posix()
            text = readme.read_text(encoding="utf-8-sig")
            for name in sorted(referenced_files(text) - ALLOWED_REFERENCES):
                checked += 1
                if not (resource / name).is_file():
                    errors.append(f"{folder}/README.md: cita {name}, que no existe en la carpeta")
            artifacts = [
                path
                for path in resource.iterdir()
                if path.is_file() and path.suffix.lower().lstrip(".") in EXTENSIONS
                and path.name != "README.md"
            ]
            if DOWNLOAD.search(text) and not artifacts:
                errors.append(
                    f"{folder}/README.md: pide descargar un archivo y la carpeta no tiene ninguno"
                )

    print(f"Archivos citados: {checked}; {len(errors)} errores")
    for error in errors:
        print(f"ERROR: {error}", file=sys.stderr)
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
