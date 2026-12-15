"""WEB20.5: isolated, review-pinned source ZIP builder (stdlib only)."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import stat
import os
import tempfile
import zipfile

REVIEW = {
    "fc-escalado": {
        "file": "FC_Escalado.scl",
        "source": "bloques-de-funcion/fc-escalado/FC_Escalado.scl",
        "sha256": "2995540fc80b0298a3174e2ee5d1adc181a698fa9975db63cd8f29f95e6909a7",
        "notes": "FC de escalado lineal. Salida rEscalado. No satura; si el rango crudo es nulo devuelve el minimo de escala. Evidencia historica: V20/S7-1500, PLCSIM 33/33 pasos, 9 casos (2026-10-21).",
    },
    "fb-alarmlatch": {
        "file": "FB_AlarmLatch.scl",
        "source": "bloques-de-funcion/fb-alarm-latch/FB_AlarmLatch.scl",
        "sha256": "139d94b56f2e402a716e97c7158f94c22f7394dba6cb34f9ae7042a215a609fe",
        "notes": "FB de enclavamiento y reconocimiento de alarma. Requiere DB de instancia y temporizador TON_TIME. Evidencia historica: V20/S7-1500, PLCSIM 65/65 pasos, 9 casos (2026-10-21).",
    },
}
LICENSE_HASH = "686b35ee4b53eb91d4a490c8e02eea4f3bc6959869745207d4e237431629432b"
PACKAGES = {
    "fc-escalado-scl.zip": ("fc-escalado",),
    "fb-alarmlatch-scl.zip": ("fb-alarmlatch",),
    "awesome-tia-portal-scl-inicial.zip": ("fc-escalado", "fb-alarmlatch"),
}

def sha(data):
    return hashlib.sha256(data).hexdigest()

def canonical(data):
    return (json.dumps(data, sort_keys=True, ensure_ascii=True, indent=2) + "\n").encode("utf-8")

def read_regular(root, rel):
    target = root / rel
    if not target.resolve().is_relative_to(root.resolve()) or target.is_symlink() or not target.is_file():
        raise ValueError("Unsafe or missing input: " + rel)
    return target.read_bytes()

def reviewed_inputs(root, manifest=None):
    license_bytes = read_regular(root, "LICENSE")
    if sha(license_bytes) != LICENSE_HASH or not license_bytes.startswith(b"MIT License"):
        raise ValueError("LICENSE changed: re-review required")
    if manifest is None:
        manifest = json.loads(read_regular(root, "prototipo-astro/src/assets/downloads-manifest.json"))
    sources = {}
    for slug, spec in REVIEW.items():
        name = spec["file"]
        entries = [e for e in manifest[slug] if e.get("file") == name and e.get("type") == "scl"]
        if len(entries) != 1:
            raise ValueError("Missing or duplicate SCL manifest entry: " + slug)
        entry = entries[0]
        data = read_regular(root, spec["source"])
        public = read_regular(root, "prototipo-astro/public/downloads/" + slug + "/" + name)
        if sha(data) != spec["sha256"] or sha(data) != entry.get("hash") or len(data) != entry.get("size") or public != data:
            raise ValueError("Source/public/manifest/review mismatch: " + slug)
        sources[slug] = data
    return license_bytes, sources

def package_members(license_bytes, sources, slugs):
    files = {"LICENSE": license_bytes}
    intro = ["Awesome TIA Portal - paquete de fuentes SCL", "", "Licencia MIT: consultar LICENSE.", "Prototipo local; no publicado.", "No incluye XML, proyectos TIA, capturas, binarios ni evidencias privadas.", "La integridad de bytes no acredita una nueva compilacion ni ejecucion industrial.", "Importar solo en un proyecto de prueba y validar la interfaz y comportamiento antes de usarlo.", ""]
    origins = []
    for slug in slugs:
        spec = REVIEW[slug]
        data = sources[slug]
        files["scl/" + spec["file"]] = data
        intro += [spec["file"], spec["notes"], "Documentacion original: https://github.com/iagorobo24-hub/awesome-tia-portal/tree/main/" + spec["source"].rsplit("/", 1)[0], ""]
        origins.append({"member": "scl/" + spec["file"], "source": spec["source"], "sha256": sha(data), "size": len(data)})
    files["LEEME.txt"] = ("\n".join(intro) + "\n").encode("utf-8")
    files["MANIFEST.json"] = canonical({"schema": 1, "license": "MIT", "license_sha256": sha(license_bytes), "sources": origins, "readme_sha256": sha(files["LEEME.txt"]), "scope": "SCL-only; local candidate; no new industrial validation"})
    return files

def zip_bytes(files):
    stream = io.BytesIO()
    # ZIP_STORED + fixed timestamps/order/attributes: stable bytes independent of zlib.
    with zipfile.ZipFile(stream, "w", compression=zipfile.ZIP_STORED) as archive:
        for name, data in sorted(files.items()):
            info = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = (stat.S_IFREG | 0o644) << 16
            info.compress_type = zipfile.ZIP_STORED
            archive.writestr(info, data)
    return stream.getvalue()

def verify_zip(blob, expected):
    with zipfile.ZipFile(io.BytesIO(blob)) as archive:
        names = archive.namelist()
        if names != sorted(expected) or archive.testzip() is not None:
            raise ValueError("Unexpected ZIP members or bad CRC")
        for name, data in expected.items():
            if archive.read(name) != data:
                raise ValueError("ZIP member mismatch: " + name)
    return True

def build(root, out, manifest=None):
    if out.is_symlink(): raise ValueError("Symlink output forbidden")
    root, out = root.resolve(), out.resolve()
    allowed = root / "prototipo-astro" / "public" / "downloads" / "paquetes-scl"
    if out != allowed or allowed.resolve() != allowed:
        raise ValueError("Only canonical package directory allowed")
    if out.exists():
        if not out.is_dir(): raise ValueError("Output must be directory")
        for f in out.iterdir():
            if f.name not in PACKAGES or not f.is_file() or f.is_symlink():
                raise ValueError("Unexpected package output: " + f.name)
    license_bytes, sources = reviewed_inputs(root, manifest)
    prepared = {}
    index = []
    for name, slugs in PACKAGES.items():
        members = package_members(license_bytes, sources, slugs)
        blob = zip_bytes(members)
        verify_zip(blob, members)
        prepared[name] = blob
        index.append({"file": name, "sha256": sha(blob), "size": len(blob), "resources": list(slugs), "members": sorted(members), "license": "MIT", "status": "local-candidate"})
    out.mkdir(parents=True, exist_ok=True)
    for name, blob in prepared.items():
        dest = out / name
        if dest.is_file() and dest.read_bytes() == blob:
            continue
        with tempfile.NamedTemporaryFile(dir=out, prefix=".package-", delete=False) as f:
            tmp=Path(f.name); f.write(blob)
        try:
            os.replace(tmp,dest)
        finally:
            if tmp.exists(): tmp.unlink()
    return index

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, required=True)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    for entry in build(args.repo, args.out):
        print(entry["file"], entry["size"], entry["sha256"])
