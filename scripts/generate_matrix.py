#!/usr/bin/env python3
"""Genera MATRIZ-TRAZABILIDAD.md a partir del frontmatter de cada README.

Uso:
    python3 scripts/generate_matrix.py            # escribe la matriz
    python3 scripts/generate_matrix.py --check    # solo verifica (CI)

Campos del frontmatter que lee esta matriz, además de los del catálogo:

    source:   [scl, xml]        fuente incluida en la carpeta
    build:    "0 errores y 0 avisos"   resultado de la compilación en TIA
    run:      "65/65 pasos, 9 casos"   resultado de la ejecución en PLCSIM
    evidence: [evidencia.json]  ficheros de evidencia de la carpeta

Los cuatro son opcionales. Sin ellos, la fila sale como ficha sin artefacto.
`source: [xml-manual]` marca un XML escrito a mano, nunca importado en TIA.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
MATRIX_PATH = REPO / "MATRIZ-TRAZABILIDAD.md"

CATEGORIES = [
    ("tipos-de-datos", "Tipos de datos (UDT)"),
    ("bloques-de-funcion", "Bloques de función"),
    ("bloques-de-organizacion", "Bloques de organización"),
    ("hmi", "HMI"),
    ("plantillas-de-proyecto", "Plantillas de proyecto"),
]

FRONTMATTER_RE = re.compile(r"^---\n(.*?)\n---\n", re.DOTALL)


def parse_frontmatter(text: str) -> dict | None:
    """Parsea el subconjunto de YAML que usa el repo, igual que el catálogo."""
    text = text.replace("\r\n", "\n")
    match = FRONTMATTER_RE.match(text)
    if not match:
        return None
    data: dict = {}
    for raw in match.group(1).splitlines():
        line = raw.split("#", 1)[0].rstrip()
        if ":" not in line:
            continue
        key, _, value = line.partition(":")
        key = key.strip()
        value = value.strip()
        if value.startswith("[") and value.endswith("]"):
            inner = value[1:-1].strip()
            data[key] = [] if not inner else [item.strip() for item in inner.split(",")]
        else:
            data[key] = value
    return data


def collect() -> dict[str, list[dict]]:
    by_category: dict[str, list[dict]] = {folder: [] for folder, _ in CATEGORIES}
    issues: list[str] = []
    for folder, _ in CATEGORIES:
        directory = REPO / folder
        if not directory.is_dir():
            issues.append(f"falta la categoría {folder}")
            continue
        for resource in sorted(path for path in directory.iterdir() if path.is_dir()):
            readme = resource / "README.md"
            if not readme.is_file():
                issues.append(f"{resource.relative_to(REPO).as_posix()}: falta README.md")
                continue
            fm = parse_frontmatter(readme.read_text(encoding="utf-8-sig"))
            if fm is None:
                issues.append(f"{readme.relative_to(REPO).as_posix()}: falta frontmatter")
                continue
            by_category[folder].append({
                "folder": resource.name,
                "path": resource.relative_to(REPO).as_posix(),
                "name": fm.get("name", resource.name),
                "status": fm.get("status", "wip"),
                "source": fm.get("source", []) or [],
                "build": fm.get("build", ""),
                "run": fm.get("run", ""),
                "evidence": fm.get("evidence", []) or [],
            })
    if issues:
        for issue in issues:
            print(f"❌ {issue}", file=sys.stderr)
        sys.exit(2)
    return by_category


def fmt_source(source: list[str]) -> str:
    if "xml-manual" in source:
        return "⚠ XML a mano"
    if "scl" in source and "xml" in source:
        return "✅ SCL + XML"
    if "scl" in source:
        return "✅ SCL"
    if "xml" in source:
        return "✅ XML"
    return "❌"


def fmt_evidence(resource: dict) -> str:
    files = resource["evidence"]
    if not files:
        return "—"
    links = [
        f"[`{name}`](./{resource['path']}/{name})" for name in files
    ]
    return ", ".join(links)


def render_table(resources: list[dict]) -> str:
    rows = [
        "| Recurso | Tipo | Fuente | Compilado | Ejecutado | Evidencia |",
        "|---|---|:---:|:---:|:---:|---|",
    ]
    for resource in resources:
        rows.append(
            "| [`{folder}`](./{path}/) | {name} | {source} | {build} | {run} | {evidence} |".format(
                folder=resource["folder"],
                path=resource["path"],
                name=resource["name"],
                source=fmt_source(resource["source"]),
                build=f"✅ {resource['build']}" if resource["build"] else "❌",
                run=f"✅ {resource['run']}" if resource["run"] else "❌",
                evidence=fmt_evidence(resource),
            )
        )
    return "\n".join(rows)


HEADER = """\
# Matriz de trazabilidad — qué hay realmente en cada carpeta

> **Este archivo se genera automáticamente** a partir del frontmatter YAML de cada
> README de recurso. No lo edites a mano: ejecuta
> `python3 scripts/generate_matrix.py` después de cambiar `status`, `source`,
> `build`, `run` o `evidence` en una ficha. El CI falla si está desincronizado.
>
> Esta matriz existe para que nadie tenga que abrir 26 README para saber qué se puede
> importar. Cada fila dice **qué hay realmente** en la carpeta y **qué falta** para
> poder usarla sin leer la ficha entera.

## Leyenda de columnas

| Columna | Significado |
|---|---|
| Fuente | Hay un `.scl` o un `.xml` importable en la carpeta. ⚠ marca un XML escrito a mano que nunca se ha importado en TIA Portal |
| Compilado | La fuente se compiló en TIA Portal V20 con **0 errores y 0 avisos** |
| Ejecutado | Se descargó a una CPU **virtual** y se observaron casos de comportamiento |
| Evidencia | Fichero de evidencia con los valores observados |

---

"""

SNIPPETS = """\
## Snippets

| Snippet | Estado |
|---|---|
| [`filtro-ton`](./snippets/filtro-ton.md) | ✅ **Verificado en ejecución**: es el filtro `OnDelay` de `FB_AlarmLatch`, ejecutado en PLCSIM con el caso `retardo-500ms` |
| [`flanco-r-trig`](./snippets/flanco-r-trig.md) | 📝 Patrón ilustrativo, sin compilación aislada |
| [`saturacion-min-max`](./snippets/saturacion-min-max.md) | 📝 Patrón ilustrativo, sin compilación aislada |

---

## Qué significa "ficha de diseño" y qué falta para cerrarla

Las carpetas que salen con ❌ en Fuente **no incluyen código**: son fichas con la interfaz
propuesta, la lógica resumida y ejemplos de uso. Sus propios README lo dicen, y esta tabla lo
confirma. **No son importables.**

Para cerrar una ficha hacen falta estos pasos, en este orden. Es el camino que se ha seguido
con `fc-escalado` y con `fb-alarm-latch`, y está documentado con sus trampas:

1. **Escribir la fuente SCL** en la carpeta, con la cabecera y los comentarios al estilo del
   repo. En un `FUNCTION` (FC) el generador de fuentes de TIA V20 **no admite** `VERSION`,
   `AUTHOR` ni `FAMILY`, y exige el tipo de retorno en la cabecera
   (`FUNCTION "X" : Void`); la salida va por `VAR_OUTPUT`.
2. **Importar la fuente** en un proyecto desechable. Importante: la sesión de Openness tiene que
   estar **offline** (`GoOffline`) para poder escribir; con la UI en línea, TIA rechaza la
   escritura con *This function is not supported in online mode*.
3. **Generar los bloques** desde la fuente y **compilar**: 0 errores y 0 avisos. El readback
   debe dar `isFailsafe=false`, `isKnowHowProtected=false` y `isConsistent=true`.
4. **Montar el arnés** (un OB1 en SCL y una tabla de tags) y volver a compilar.
5. **Descargar a una CPU virtual** y ejecutar un plan de casos de comportamiento. Los pasos
   concretos, y las cuatro condiciones que la API impone, están en
   [`R28`](https://github.com/iagorobo24-hub/T-IA-Portal-RocaRoibas/blob/master/10-kb/20-recetas/R28-aceptacion-plcsim.md).
6. **Escribir la evidencia** con los valores observados y publicarla en la carpeta.

Las cuatro condiciones que hacen falta a la vez y que no son evidentes:

| # | Condición | Qué pasa si no se cumple |
|---|---|---|
| 1 | La sesión Openness va **adjunta** al TIA abierto (`AttachToOpenProject`) | La descarga falla con `Connect to module PLC_1 failed` |
| 2 | **~100 s** tras arrancar el Control Panel de PLCSIM Advanced | La primera descarga falla y la segunda funciona |
| 3 | `IInstance::UpdateTagList()` antes de leer tags | La lectura simbólica devuelve `-47` |
| 4 | Los tags se nombran **sin el prefijo de tabla** | La lectura devuelve `-4` |

---

"""


def render() -> str:
    by_category = collect()
    parts = [HEADER]
    for folder, title in CATEGORIES:
        parts.append(f"## {title}\n\n{render_table(by_category[folder])}\n\n---\n\n")
    parts.append(SNIPPETS)

    resources = [r for rows in by_category.values() for r in rows]
    total = len(resources)
    verified = [r for r in resources if r["status"] == "verified"]
    hand_written = [r for r in resources if "xml-manual" in r["source"]]
    without_code = [r for r in resources if not r["source"]]
    names = ", ".join(f"`{r['name']}`" for r in verified) or "ninguno"
    parts.append("## En resumen\n\n")
    parts.append(
        f"- **{len(verified)} de {total} recursos** tienen código importable, compilado y "
        f"ejecutado con evidencia: {names}.\n"
    )
    parts.append(
        f"- **{len(hand_written)} de {total}** incluyen un XML escrito a mano que nunca se ha "
        f"importado en TIA Portal: no cuenta como fuente.\n"
    )
    parts.append(
        f"- **{len(without_code)} de {total}** son fichas de diseño sin código. Son útiles como "
        f"especificación, y su README lo dice con claridad; no como pieza importable.\n"
    )
    parts.append(
        "\nEl [`CATALOG.md`](./CATALOG.md) marca el estado de cada carpeta; esta tabla lo desglosa.\n"
    )
    return "".join(parts)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="No escribe: falla si está desincronizado.")
    args = parser.parse_args()

    rendered = render()
    if args.check:
        if not MATRIX_PATH.exists():
            print("❌ MATRIZ-TRAZABILIDAD.md no existe", file=sys.stderr)
            return 1
        current = MATRIX_PATH.read_text(encoding="utf-8-sig").replace("\r\n", "\n")
        if current != rendered:
            print(
                "❌ MATRIZ-TRAZABILIDAD.md está desincronizada con el frontmatter de los recursos.\n"
                "   Ejecuta: python3 scripts/generate_matrix.py\n"
                "   Y commitea el resultado.",
                file=sys.stderr,
            )
            return 1
        print("✅ MATRIZ-TRAZABILIDAD.md sincronizada")
        return 0

    MATRIX_PATH.write_text(rendered, encoding="utf-8")
    print(f"✅ Generado {MATRIX_PATH.relative_to(REPO).as_posix()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
