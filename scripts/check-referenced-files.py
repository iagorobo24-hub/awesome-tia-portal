#!/usr/bin/env python3
"""Falla si un README de recurso nombra un archivo que no está en su carpeta.

No juzga el contenido técnico del recurso. Comprueba dos cosas:

1. Todo nombre de archivo suelto citado en el README (entre comillas invertidas o
   como enlace relativo, con o sin "./") existe en esa carpeta, con el nombre
   exacto. Las rutas con carpeta (assets/foto.png) se dejan a check-local-links.py.
2. Ningún README pide descargar "el archivo" si la carpeta no tiene ningún
   artefacto (.xml, .scl, .zip...) aparte del propio README.
"""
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
# Extensión cerrada a propósito: así los nombres de campo del PLC, como
# "Diagnostico.xSimulacion", no se confunden con archivos.
ARTIFACT = r"\.(?:xml|scl|s7dcl|zip|zap20|ap20|csv|json|pdf|png|jpg|svg|md|txt)"
NAME = r"[^`\s/]+" + ARTIFACT
BACKTICK_REF = re.compile(r"`(" + NAME + r")`", re.IGNORECASE)
LINK_REF = re.compile(r"\]\((?:\./)?(" + NAME + r")\)", re.IGNORECASE)
ARTIFACT_SUFFIX = re.compile(ARTIFACT + r"$", re.IGNORECASE)
# Nombre del entorno TIA que se cita como diagnóstico, no como artefacto del repo.
ALLOWED_REFERENCES = {"Settings.xml"}
DOWNLOAD = re.compile(r"descarg\w*\s+(?:el|la)\s+(?:archivo|fichero)", re.IGNORECASE)


def referenced_files(text: str) -> set[str]:
    names = {m.group(1) for m in BACKTICK_REF.finditer(text)}
    names |= {m.group(1) for m in LINK_REF.finditer(text)}
    return names - ALLOWED_REFERENCES


def check_resource(resource: Path, folder: str, errors: list[str]) -> int:
    readme = resource / "README.md"
    if not readme.is_file():
        errors.append(f"Falta README: {folder}")
        return 0

    text = readme.read_text(encoding="utf-8-sig")
    present = sorted(path.name for path in resource.iterdir() if path.is_file())
    exact = set(present)
    by_lower = {name.lower(): name for name in present}

    checked = 0
    for name in sorted(referenced_files(text)):
        checked += 1
        if name in exact:
            continue
        if name.lower() in by_lower:
            errors.append(
                f"{folder}/README.md: cita {name} y el archivo es "
                f"{by_lower[name.lower()]}; en Linux (CI) no coincide"
            )
        else:
            errors.append(f"{folder}/README.md: cita {name}, que no existe en la carpeta")

    if DOWNLOAD.search(text) and not any(
        name != "README.md" and ARTIFACT_SUFFIX.search(name) for name in present
    ):
        errors.append(
            f"{folder}/README.md: pide descargar un archivo y la carpeta no tiene ninguno"
        )
    return checked


def main() -> int:
    errors: list[str] = []
    checked = 0
    for category in CATEGORIES:
        directory = ROOT / category
        if not directory.is_dir():
            errors.append(f"Falta categoría: {category}")
            continue
        for resource in sorted(path for path in directory.iterdir() if path.is_dir()):
            folder = resource.relative_to(ROOT).as_posix()
            checked += check_resource(resource, folder, errors)

    print(f"Referencias comprobadas: {checked}; {len(errors)} errores")
    for error in errors:
        print(f"ERROR: {error}", file=sys.stderr)
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
