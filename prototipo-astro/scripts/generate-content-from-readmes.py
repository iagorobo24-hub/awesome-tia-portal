#!/usr/bin/env python3
"""
Genera los ficheros de contenido de Astro a partir de los README originales.

Los README originales del repositorio son la fuente canónica. Este script es
determinista: misma entrada produce misma salida. Los ficheros generados están
marcados explícitamente como "no editar manualmente" y se regeneran en cada
build. No existe edición manual paralela de fichas.

Uso:
    python3 scripts/generate-content-from-readmes.py

El script lee los README de las 5 categorías de recursos, extrae el frontmatter
YAML y el cuerpo, y escribe un fichero Markdown compatible con Astro Content
Collections en src/content/docs/generated/.
"""
from __future__ import annotations

import re
import shutil
import subprocess
import hashlib
import json
import sys
from pathlib import Path

# Ruta raíz del repositorio awesome-tia-portal (padre de prototipo-astro/)
SCRIPT = Path(__file__).resolve()
PROTO = SCRIPT.parent.parent  # prototipo-astro/
REPO = PROTO.parent  # awesome-tia-portal/

OUT_DIR = PROTO / "src" / "content" / "docs"

# Categorías de recursos y sus carpetas en el repositorio original.
# (carpeta_repo, tipo_forzado_o_None)
CATEGORIES = [
    ("tipos-de-datos", "udt"),
    ("bloques-de-funcion", None),  # tipo se lee del frontmatter (fb/fc)
    ("bloques-de-organizacion", "ob"),
    ("hmi", None),  # tipo se lee del frontmatter (hmi-faceplate/hmi-pantalla)
    ("plantillas-de-proyecto", "plantilla"),
]

FRONTMATTER_RE = re.compile(r"^---\n(.*?)\n---\n", re.DOTALL)
# Patrón de enlace markdown: [texto](ruta "título opcional")
MD_LINK_RE = re.compile(r"\[([^\]]*)\]\(\s*([^)\s]+)([^)]*)\)")

REQUIRED_FIELDS = ("name", "type", "status", "level")

VALID_TYPES = {
    "udt", "fb", "fc", "ob", "hmi-faceplate", "hmi-pantalla", "plantilla",
}

VALID_STATUSES = {"planned", "documented", "imported", "verified", "wip"}

VALID_LEVELS = {"basico", "medio", "avanzado"}


def normalize_body_for_web(body: str) -> str:
    """Only normalize heading level and unsupported SCL fence info strings.

    SCL code itself stays literal. No syntax grammar is claimed.
    """
    fence = None
    lines = []
    for line in body.splitlines(keepends=True):
        marker = re.match(r"^ {0,3}(`{3,}|~{3,})([^\r\n]*)", line)
        if marker:
            token, info = marker.groups()
            if fence is None:
                fence = token
                # Expressive Code has no SCL grammar. Use explicit plain text.
                if re.fullmatch(r"\s*scl\s*", info, re.IGNORECASE):
                    line = line[:marker.start(2)] + "text" + line[marker.end(2):]
            elif token[0] == fence[0] and len(token) >= len(fence) and not info.strip():
                fence = None
        elif fence is None:
            line = re.sub(r"^( {0,3})# ", r"\1## ", line)
        lines.append(line)
    return "".join(lines)


def resource_summary(body: str) -> str:
    """Use only the introductory blockquote immediately after the resource H1.

    A status banner before H1 is not a description; never synthesize claims.
    The original README and its validation metadata are unchanged.
    """
    match = re.search(r"(?m)^# [^\r\n]+\r?\n(?:[ \t]*\r?\n)*((?:>[^\r\n]*(?:\r?\n|$))+)", body)
    if not match:
        return ""
    text = " ".join(line.lstrip("> ").strip() for line in match.group(1).splitlines())
    text = MD_LINK_RE.sub(r"\1", text)
    text = re.sub(r"<[^>]*>", "", text).replace("**", "").replace("\x60", "")
    return " ".join(text.split())


def parse_frontmatter(text: str) -> tuple[dict | None, str]:
    """Extrae frontmatter YAML y cuerpo del texto de un README."""
    m = FRONTMATTER_RE.match(text)
    if not m:
        return None, text
    data: dict = {}
    for raw in m.group(1).splitlines():
        line = raw.split("#", 1)[0].rstrip()
        if not line.strip() or ":" not in line:
            continue
        key, _, value = line.partition(":")
        key = key.strip()
        value = value.strip()
        if value.startswith("[") and value.endswith("]"):
            inner = value[1:-1].strip()
            data[key] = [] if not inner else [i.strip() for i in inner.split(",")]
        else:
            data[key] = value
    body = FRONTMATTER_RE.sub("", text, count=1)
    return data, body


def validate_fm(fm: dict, readme_path: Path) -> list[str]:
    """Valida campos obligatorios y valores permitidos. Devuelve lista de errores."""
    errors: list[str] = []
    for field in REQUIRED_FIELDS:
        if field not in fm or not fm[field]:
            errors.append(f"{readme_path}: frontmatter sin campo obligatorio '{field}'")
    if "type" in fm and fm["type"] not in VALID_TYPES:
        errors.append(f"{readme_path}: type='{fm['type']}' no válido (esperado: {sorted(VALID_TYPES)})")
    if "status" in fm and fm["status"] not in VALID_STATUSES:
        errors.append(f"{readme_path}: status='{fm['status']}' no válido (esperado: {sorted(VALID_STATUSES)})")
    if "level" in fm and fm["level"] not in VALID_LEVELS:
        errors.append(f"{readme_path}: level='{fm['level']}' no válido (esperado: {sorted(VALID_LEVELS)})")
    return errors


def slugify(name: str) -> str:
    """Crea un slug de archivo a partir del nombre del recurso."""
    s = name.strip().lower()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    s = re.sub(r"-+", "-", s).strip("-")
    return s or "recurso"


def _is_under(child: Path, parent: Path) -> bool:
    """Devuelve True si child está dentro de parent (o es igual a él)."""
    try:
        child.relative_to(parent)
        return True
    except ValueError:
        return False


def _load_history_map() -> dict[str, str]:
    """Lee HISTORY_MAP de src/lib/routes.ts y devuelve {clave: target} para las entradas 'available'.

    Es el registro centralizado de rutas: un enlace a un documento original del
    repositorio (p. ej. MATRIZ-TRAZABILIDAD.md) se resuelve a su destino web
    canónico en el portal, respetando la base de GitHub Pages.
    """
    routes_path = PROTO / "src" / "lib" / "routes.ts"
    text = routes_path.read_text(encoding="utf-8")
    result: dict[str, str] = {}
    for block in re.finditer(r'"([^"]+)\.md"\s*:\s*\{([^}]*)\}', text):
        key = block.group(1).strip().lower()
        if key.startswith("/"):
            key = key[1:]
        body = block.group(2)
        tm = re.search(r'target:\s*"([^"]+)"', body)
        sm = re.search(r'status:\s*"([^"]+)"', body)
        if tm and sm and sm.group(1) == "available":
            result[key] = tm.group(1)
    return result


def _resource_slug_for(resolved: Path, slug_to_readme: dict[str, Path]) -> str | None:
    """Devuelve el slug del recurso que contiene la ruta resuelta, o None."""
    for cand_slug, cand_readme in slug_to_readme.items():
        if resolved == cand_readme or _is_under(resolved, cand_readme.parent):
            return cand_slug
    return None


def clean_body(
    body: str,
    readme_dir: Path,
    assets_dir: Path,
    slug: str,
    slug_to_readme: dict[str, Path],
    out_dir: Path,
    history_map: dict[str, str],
) -> str:
    """Limpia el cuerpo y reescribe rutas relativas al README.

    Copia las imágenes y archivos referenciados desde la carpeta original del
    recurso a ubicaciones válidas dentro del directorio generado y reescribe
    los enlaces para que resuelvan correctamente desde el fichero generado.
    """
    # Patrón: ![alt](ruta) o ![alt](ruta "título")
    md_img = re.compile(r"!\[([^\]]*)\]\(\s*([^)\s]+)(?:\s+[^)]*)?\)")
    # Patrón HTML:  src="ruta"
    html_img = re.compile(r'<img[^>]+src=["\']([^"\']+)["\'][^>]*>')

    def replace_md_img(m: re.Match) -> str:
        alt, src = m.group(1), m.group(2)
        if src.startswith(("#", "http://", "https://", "mailto:", "data:")):
            return m.group(0)
        copied = _copy_image(src, readme_dir, assets_dir)
        if copied:
            if (readme_dir / src).resolve().relative_to(REPO).as_posix() in CAPTURE_CROPS:
                alt += " (copia pública con barra superior recortada)"
            return f"![{alt}]({copied})"
        return m.group(0)

    def replace_html_img(m: re.Match) -> str:
        src_match = re.search(r'src=["\']([^"\']+)["\']', m.group(0))
        if not src_match:
            return m.group(0)
        src = src_match.group(1)
        if src.startswith(("#", "http://", "https://", "mailto:", "data:")):
            return m.group(0)
        copied = _copy_image(src, readme_dir, assets_dir)
        if copied:
            return m.group(0).replace(src, copied)
        return m.group(0)

    body = md_img.sub(replace_md_img, body)
    body = html_img.sub(replace_html_img, body)

    # Reescribe enlaces markdown regulares (no imágenes) para que resuelvan
    # desde la URL de la página generada (no desde la ubicación del fichero
    # origen). Los enlaces relativos se transforman en rutas canónicas del
    # portal, respetando la base de GitHub Pages.
    def replace_link(m: re.Match) -> str:
        text, target, tail = m.group(1), m.group(2).strip(), m.group(3)
        if target.startswith(("#", "http://", "https://", "mailto:", "data:")):
            return m.group(0)

        # Ruta absoluta que empieza por /: posible asset del portal (sin cambios).
        if target.startswith("/"):
            if target.startswith("/assets/"):
                filename = target.rsplit("/", 1)[-1]
                src_path = assets_dir / filename
                if src_path.is_file():
                    return f"[{text}](../../assets/generated-images/{filename}{tail})"
            return m.group(0)

        # Ruta relativa: resolver contra el directorio del README original.
        resolved = (readme_dir / target).resolve()
        if not resolved.exists():
            # Los enlaces originales a veces sobran niveles "..". Intenta
            # resolver la parte tras los ".." contra la raíz del repositorio.
            t2 = target
            while t2.startswith("../") or t2.startswith("./"):
                t2 = t2[3:]
            cand = REPO / t2
            if cand.exists():
                resolved = cand

        if resolved.is_file():
            suffix = resolved.suffix.lower()
            res_slug = _resource_slug_for(resolved, slug_to_readme)
            if suffix == ".md":
                # Documento markdown dentro de un recurso -> ficha del recurso.
                if res_slug:
                    return f"[{text}](/biblioteca/ficha/{res_slug}/){tail}"
                # Documento compartido / raíz del repositorio -> destino canónico
                # según el registro centralizado de rutas (HISTORY_MAP).
                try:
                    rel = resolved.relative_to(REPO)
                except ValueError:
                    rel = resolved.name
                key = rel.as_posix().lower()
                if key.endswith(".md"):
                    key = key[:-3]
                key = key.lstrip("/")
                if key in history_map:
                    return f"[{text}]({history_map[key]}{tail})"
                # Fallback general para documentos de raíz sin ruta canónica:
                # centro de herramientas.
                return f"[{text}](/herramientas/){tail}"
            # Artefacto no-markdown -> URL de descarga publicada (public/downloads).
            art_slug = res_slug or slug
            return f"[{text}](/downloads/{art_slug}/{resolved.name}{tail})"

        if resolved.is_dir():
            dslug = _resource_slug_for(resolved, slug_to_readme)
            if dslug:
                return f"[{text}](/biblioteca/ficha/{dslug}/){tail}"
            # Directorio compartido/herramientas de la raíz del repositorio ->
            # centro de herramientas del portal.
            try:
                rel = resolved.relative_to(REPO)
            except ValueError:
                rel = None
            if rel is not None and rel.as_posix().lower().startswith("tools/"):
                return f"[{text}](/herramientas/){tail}"
            return m.group(0)

        # No existe localmente: intentar HISTORY_MAP por nombre base del target.
        base = Path(target).name.lower()
        if base.endswith(".md"):
            base = base[:-3]
        if base in history_map:
            return f"[{text}]({history_map[base]}{tail})"
        # Enlace a ficha de recurso por slug (p. ej. "udt-motor.md").
        if base in slug_to_readme:
            return f"[{text}](/biblioteca/ficha/{base}/){tail}"
        return m.group(0)

    body = MD_LINK_RE.sub(replace_link, body)

    lines = []
    for line in body.splitlines():
        if 'class="badge badge--' in line or '<span class="badge' in line:
            continue
        lines.append(line)
    while lines and not lines[0].strip():
        lines.pop(0)
    # La plantilla de ficha (Ficha.astro) ya renderiza el nombre del recurso
    # como <h1> y su línea de metadatos. Se elimina el H1 inicial del README
    # para no duplicar el título en la página.
    if lines and lines[0].startswith("# "):
        lines.pop(0)
        while lines and not lines[0].strip():
            lines.pop(0)
    return "\n".join(lines).strip() + "\n"


_image_cache: dict[Path, str | None] = {}

CAPTURE_CROPS = {
    "bloques-de-funcion/fb-alarm-latch/assets/tia-v20-fb-alarm-latch-2026-09-24.jpg": "e6fa08c72306a2e1a71ee64f528acfd9328f073d",
    "bloques-de-funcion/fb-alarm-latch/assets/tia-v20-ob1-sin-llamada-2026-09-24.jpg": "9785046815d8e68d5bb6950cca5b2422f7753889"
}



def _copy_image(src: str, readme_dir: Path, assets_dir: Path) -> str | None:
    """Copia una imagen desde la carpeta del README a assets_dir.

    Devuelve la ruta relativa para usar en Markdown (/assets/...) o None.
    """
    src_path = (readme_dir / src).resolve()
    if not src_path.is_relative_to(REPO):
        raise ValueError("Imagen fuera del repositorio")
    if src_path in _image_cache:
        return _image_cache[src_path]
    if not src_path.is_file():
        _image_cache[src_path] = None
        return None
    assets_dir.mkdir(parents=True, exist_ok=True)
    dst = assets_dir / src_path.name
    relative = src_path.relative_to(REPO).as_posix()
    if relative in CAPTURE_CROPS:
        subprocess.run(["node", str(PROTO / "scripts" / "crop-public-capture.mjs"),
                        str(src_path), str(dst), CAPTURE_CROPS[relative]], check=True)
    else:
        shutil.copy2(src_path, dst)
    result = f"/assets/{dst.name}"
    _image_cache[src_path] = result
    return result


def generate() -> int:
    errors: list[str] = []
    generated: list[Path] = []
    assets_dir = PROTO / "src" / "assets" / "generated-images"
    # Registro centralizado de rutas: destino web canónico de los documentos
    # originales del repositorio (p. ej. MATRIZ-TRAZABILIDAD.md -> /validacion/).
    history_map = _load_history_map()
    # Deteccion de colisiones de slug: slug -> fichero README origen.
    slug_to_readme: dict[str, Path] = {}
    # Manifiesto de descargas: slug -> lista de artefactos publicables.
    downloads_manifest: dict[str, list[dict]] = {}
    # Los archivos descargables se escriben en public/ para que Astro los
    # copie verbatim a dist/ (src/assets/ solo copia lo importado en el grafo).
    downloads_dir = PROTO / "public" / "downloads"

    for cat_folder, forced_type in CATEGORIES:
        cat_path = REPO / cat_folder
        if not cat_path.is_dir():
            errors.append(f"Falta categoría: {cat_folder}")
            continue
        for readme in sorted(p for p in cat_path.iterdir() if p.is_dir() and (p / "README.md").is_file()):
            readme_file = readme / "README.md"
            text = readme_file.read_text(encoding="utf-8-sig")
            fm, body = parse_frontmatter(text)

            if fm is None:
                errors.append(f"{readme_file}: falta frontmatter YAML")
                continue

            fm_errors = validate_fm(fm, readme_file)
            errors.extend(fm_errors)
            if fm_errors:
                continue

            resource_type = forced_type or fm.get("type", "")
            if resource_type not in VALID_TYPES:
                errors.append(f"{readme_file}: tipo no válido '{resource_type}'")
                continue

            slug = slugify(fm["name"])
            # Deteccion de colisiones: dos recursos distintos no pueden compartir slug.
            if slug in slug_to_readme:
                errors.append(
                    f"COLISION de slug '{slug}': '{readme_file}' y "
                    f"'{slug_to_readme[slug]}' generarian el mismo fichero."
                )
                continue
            slug_to_readme[slug] = readme_file

            out_path = OUT_DIR / f"{slug}.md"

            # title es obligatorio en el esquema de Astro; se deriva de name.
            fm["title"] = fm.get("title") or fm["name"]
            fm["repo_path"] = readme_file.relative_to(REPO).as_posix()
            summary = fm.get("description") or resource_summary(body)
            if summary:
                fm["description"] = summary

            # Construye el fichero generado. El frontmatter YAML debe ir al
            # principio del archivo para que Astro lo reconzca.
            lines: list[str] = []
            lines.append("---")
            lines.append("# GENERADO AUTOMÁTICAMENTE desde el README original. NO EDITAR MANUALMENTE.")
            lines.append(f"# Fuente: {readme_file.relative_to(REPO).as_posix()}")
            # Escribe frontmatter ordenado
            ordered_keys = ["title", "description", "repo_path", "name", "type", "status", "level",
                            "tia_version", "tia_compat", "plc_family", "hmi_panel",
                            "depends_on", "used_by", "tags", "source", "build", "run", "evidence"]
            seen: set[str] = set()
            for key in ordered_keys:
                if key in fm:
                    val = fm[key]
                    if key in {"description", "repo_path"}:
                        lines.append(f"{key}: {json.dumps(str(val), ensure_ascii=False)}")
                    elif isinstance(val, list):
                        lines.append(f"{key}: [{', '.join(val)}]")
                    else:
                        lines.append(f"{key}: {val}")
                    seen.add(key)
            # Cualquier campo extra no ordenado
            for key, val in fm.items():
                if key not in seen:
                    if isinstance(val, list):
                        lines.append(f"{key}: [{', '.join(val)}]")
                    else:
                        lines.append(f"{key}: {val}")
            lines.append("---")
            lines.append("")
            # El cuerpo limpio determina qué artefactos se enlazan realmente
            # (/downloads/<slug>/<archivo>); sólo esos se publican además de los
            # del manifiesto, para no exponer material no referenciado.
            cuerpo_limpio = clean_body(
                body, readme, assets_dir, slug, slug_to_readme, OUT_DIR, history_map
            )
            cuerpo_limpio = normalize_body_for_web(cuerpo_limpio)
            lines.append(cuerpo_limpio)
            lines.append("")

            out_path.write_text("\n".join(lines), encoding="utf-8")
            generated.append(out_path)

            referenciados = {
                m.group(1)
                for m in re.finditer(r"/downloads/[^/\s)\"']+/([^)\s\"'#?]+)", cuerpo_limpio)
            }

            # Publica en public/downloads/<slug>/ los artefactos que el contenido
            # enlaza y los que el manifiesto declara. Los archivos originales del
            # repositorio no se modifican, solo se publican copias.
            artifact_entries: list[dict] = []
            publicados: set[str] = set()
            downloads_dir.mkdir(parents=True, exist_ok=True)
            for f in sorted(readme.rglob("*")):
                if not f.is_file():
                    continue
                if f.name.lower() == "readme.md" or f.suffix.lower() == ".md":
                    continue
                name = f.name
                low = name.lower()
                dst_dir = downloads_dir / slug
                dst_dir.mkdir(parents=True, exist_ok=True)
                # Todo archivo publicado debe quedar inventariado; los auxiliares
                # se distinguen de las fuentes de biblioteca revisadas.
                if low.endswith(".scl") and "arnes" not in low:
                    label = "Fuente .scl"
                    ftype = "scl"
                elif low.endswith(".xml") and "arnes" not in low:
                    label = "XML escrito a mano" if "xml-manual" in fm.get("source", []) else "XML exportado"
                    ftype = "xml"
                elif low.startswith("evidencia-") and low.endswith(".json"):
                    label = f"Evidencia: {name[:-5]}"
                    ftype = "evidence"
                else:
                    label = None
                    ftype = None
                # Se publica lo declarado en el manifiesto y lo enlazado desde el
                # contenido; el resto no se expone como descarga.
                if label is None and name not in referenciados:
                    continue
                if name in publicados:
                    errors.append(f"Colisión de artefacto publicado: {slug}/{name}")
                    continue
                if label is None:
                    if low.endswith(".scl") and "arnes" in low:
                        label, ftype = "Arnés histórico de prueba (no bloque de biblioteca)", "harness"
                    elif low.endswith((".png", ".jpg", ".jpeg")):
                        label, ftype = "Captura de evidencia", "image"
                    elif low.endswith(".csv"):
                        label, ftype = "CSV de ejemplo", "csv"
                    else:
                        label, ftype = "Artefacto auxiliar referenciado", "auxiliary"
                if f.resolve().relative_to(REPO).as_posix() in CAPTURE_CROPS:
                    raise ValueError("Captura privada no autorizada como descarga directa: " + name)
                source_bytes = f.read_bytes()
                published_bytes = source_bytes
                provenance = {}
                # Sólo estas dos evidencias históricas requieren una copia pública
                # saneada. Nunca se modifica el original ni el resultado industrial.
                if slug in {"fc-escalado", "fb-alarmlatch"} and name == "evidencia-reimportacion-2026-12-10.json":
                    evidence = json.loads(source_bytes)
                    if not isinstance(evidence.get("log"), str) or not isinstance(evidence.get("environment", {}).get("project"), str):
                        raise ValueError(f"Esquema de evidencia cambiado: {slug}/{name}")
                    evidence["log"] = "[ruta local omitida]"
                    evidence["environment"]["project"] = "[ruta local omitida]"
                    published_bytes = (json.dumps(evidence, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
                    provenance = {
                        "sourceHash": hashlib.sha256(source_bytes).hexdigest(),
                        "transformation": "redact-local-paths-v1",
                        "redactedFields": ["log", "environment.project"],
                    }
                    label += " (copia pública saneada)"
                (dst_dir / name).write_bytes(published_bytes)
                publicados.add(name)
                href = f"/downloads/{slug}/{name}"
                artifact_entries.append({
                    "label": label,
                    "href": href,
                    "file": name,
                    "type": ftype,
                    "source": f.relative_to(REPO).as_posix(),
                    "hash": hashlib.sha256(published_bytes).hexdigest(),
                    "size": len(published_bytes),
                    **provenance,
                })
            # Retira copias obsoletas de ejecuciones anteriores para este slug:
            # public/downloads es un artefacto generado, no una fuente.
            for existing in sorted((downloads_dir / slug).glob("*")):
                if existing.is_file() and existing.name not in publicados:
                    existing.unlink()
            if artifact_entries:
                downloads_manifest[slug] = artifact_entries

    # Agregar paquetes ZIP de descarga (WEB20.5) generados por
    # scripts/build_download_packages.py en public/downloads/paquetes-scl/.
    if errors:
        for error in errors: print(f"ERROR: {error}", file=sys.stderr)
        return 1
    from build_download_packages import build as build_download_packages
    paquetes_dir = PROTO / "public" / "downloads" / "paquetes-scl"
    build_download_packages(REPO, paquetes_dir, downloads_manifest)
    if paquetes_dir.is_dir():
        paquetes_entradas = []
        for zip_path in sorted(paquetes_dir.glob("*.zip")):
            zip_bytes = zip_path.read_bytes()
            nombre = zip_path.name
            paquetes_entradas.append({
                "label": "Paquete SCL " + nombre.replace("-scl.zip", "").replace("-", " ").title(),
                "href": f"/downloads/paquetes-scl/{nombre}",
                "file": nombre,
                "type": "zip",
                "hash": hashlib.sha256(zip_bytes).hexdigest(),
                "size": zip_path.stat().st_size,
            })
        if paquetes_entradas:
            downloads_manifest["paquetes-scl"] = paquetes_entradas

    # Escribe el manifiesto de descargas (slug -> artefactos con hash SHA-256)
    # para que las fichas enlacen a los archivos reales publicados.
    manifest_path = PROTO / "src" / "assets" / "downloads-manifest.json"
    manifest_path.write_text(json.dumps(downloads_manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    # Limpieza segura de documentos generados obsoletos, exclusivamente dentro
    # del directorio generado. Un fichero .md en OUT_DIR cuyo slug no corresponda
    # a un recurso actual se elimina (ya no tiene fuente canonica).
    current_slugs = set(slug_to_readme.keys())
    if OUT_DIR.is_dir():
        for existing in OUT_DIR.glob("*.md"):
            if existing.stem not in current_slugs:
                existing.unlink()
                generated = [g for g in generated if g != existing]

    if errors:
        for e in errors:
            print(f"ERROR: {e}", file=sys.stderr)
        print(f"\n{len(generated)} fichas generadas, {len(errors)} error(es) de metadatos.", file=sys.stderr)
        return 1

    print(f"{len(generated)} fichas generadas correctamente en {OUT_DIR.relative_to(PROTO)}")
    # Keep visual interfaces derived from the same original resource sources.
    from generate_interface_diagrams import sync as sync_interface_diagrams
    print(f"{sync_interface_diagrams(REPO)} interface artifacts generated")
    return 0


if __name__ == "__main__":
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    sys.exit(generate())
