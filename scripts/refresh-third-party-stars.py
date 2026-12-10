#!/usr/bin/env python3
"""Refresca los datos publicos (estrellas) de los proyectos de terceros que cita el repo.

Uso:
    python3 scripts/refresh-third-party-stars.py            # muestra la tabla
    python3 scripts/refresh-third-party-stars.py --write    # actualiza el markdown
    python3 scripts/refresh-third-party-stars.py --check    # dice si esta desactualizado

Reglas:
- Nunca falla por la red ni por la API: si GitHub no responde, avisa por stderr y
  deja los valores anteriores. Asi se puede llamar desde CI sin romperlo.
- Un token opcional en GITHUB_TOKEN sube el limite de peticiones (60/h sin token).
- Solo se guardan datos publicos (estrellas y fecha). No se guarda nada de terceros.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import date
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
TARGET = REPO / "ia-tia-portal" / "datos-terceros.md"
START = "<!-- REFRESH:INICIO -->"
END = "<!-- REFRESH:FIN -->"

# (nombre visible, slug de GitHub)
PROJECTS = [
    ("tiaportal-mcp", "heilingbrunner/tiaportal-mcp"),
    ("vscode-tiaportal-mcp", "heilingbrunner/vscode-tiaportal-mcp"),
    ("totally-integrated-claude", "Czarnak/totally-integrated-claude"),
    ("tia-portal-openness-mcpserver", "chewcw/tia-portal-openness-mcpserver"),
    ("tia-copilot-genai-bridge", "feelautom/tia-copilot-genai-bridge"),
    ("T-IA Connect AgentGateway", "feelautom/mcp-hack26-tia-connect-agentgateway"),
]

HEADER = f"""# Datos de terceros (estrellas)

Tabla de datos publicos de los proyectos que cita este repositorio. La mantiene
[`scripts/refresh-third-party-stars.py`](../scripts/refresh-third-party-stars.py).

- Los numeros son informativos: no son una medida de calidad ni una recomendacion.
- Cada fila lleva la fecha de la ultima comprobacion. Si el dato no se pudo leer, se
  conserva el anterior.
- El repo no copia codigo de estos proyectos; solo enlaza y describe.

"""


def fetch_stars(slug: str, timeout: float = 10.0) -> int | None:
    url = f"https://api.github.com/repos/{slug}"
    request = urllib.request.Request(url, headers={"Accept": "application/vnd.github+json",
                                                  "User-Agent": "awesome-tia-portal-stars"})
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        request.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            data = json.load(response)
        return int(data["stargazers_count"])
    except (urllib.error.URLError, urllib.error.HTTPError, KeyError, ValueError, TimeoutError) as exc:
        print(f"Aviso: no se pudo leer {slug} ({exc}). Se conserva el dato anterior.", file=sys.stderr)
        return None


def previous_values() -> dict[str, str]:
    """Lee las estrellas ya escritas para no perderlas si la API falla."""
    if not TARGET.is_file():
        return {}
    values: dict[str, str] = {}
    for line in TARGET.read_text(encoding="utf-8").splitlines():
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) != 4:
            continue
        match = re.search(r"github\.com/([^)\s]+)", cells[1])
        if match:
            values[match.group(1)] = cells[2]
    return values


def render_table() -> str:
    old = previous_values()
    today = date.today().isoformat()
    rows = ["| Proyecto | Repositorio | Estrellas | Comprobado |", "|---|---|:---:|:---:|"]
    for name, slug in PROJECTS:
        stars = fetch_stars(slug)
        if stars is None:
            stars_text = old.get(slug, "sin dato")
            checked = "sin comprobar"
        else:
            stars_text = str(stars)
            checked = today
        rows.append(f"| {name} | [{slug}](https://github.com/{slug}) | {stars_text} | {checked} |")
    return "\n".join(rows)


def build_document(table: str) -> str:
    return f"{HEADER}{START}\n{table}\n{END}\n"


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="Actualiza ia-tia-portal/datos-terceros.md")
    parser.add_argument("--check", action="store_true", help="Falla (codigo 3) si la tabla esta desactualizada")
    args = parser.parse_args()

    table = render_table()
    document = build_document(table)

    if args.check:
        if not TARGET.is_file() or TARGET.read_text(encoding="utf-8") != document:
            print("La tabla de ia-tia-portal/datos-terceros.md esta desactualizada. Ejecuta el script con --write.")
            return 3
        print("Tabla de terceros al dia.")
        return 0

    if args.write:
        TARGET.write_text(document, encoding="utf-8")
        print(f"Actualizado {TARGET.relative_to(REPO).as_posix()}")
        return 0

    print(table)
    return 0


if __name__ == "__main__":
    sys.exit(main())
