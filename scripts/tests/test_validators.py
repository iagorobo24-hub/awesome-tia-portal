#!/usr/bin/env python3
"""Pruebas de los validadores de `scripts/`.

Uso:
    python3 scripts/tests/test_validators.py

Solo usa la biblioteca estándar: no hay dependencias que instalar. Cada prueba
monta una carpeta temporal con el README y los archivos del caso, así que no
toca el repositorio.
"""
from __future__ import annotations

import importlib.util
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPTS = Path(__file__).resolve().parent.parent


def load(name: str, filename: str):
    """Carga un script con guion en el nombre como módulo importable."""
    spec = importlib.util.spec_from_file_location(name, SCRIPTS / filename)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


referenced = load("check_referenced_files", "check-referenced-files.py")
xml_check = load("validate_xml", "validate-xml.py")
catalog = load("generate_catalog", "generate_catalog.py")
matrix = load("generate_matrix", "generate_matrix.py")
local_links = load("check_local_links", "check-local-links.py")


class Fixture(unittest.TestCase):
    """Crea una carpeta de recurso temporal."""

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.root = Path(self._tmp.name)

    def tearDown(self) -> None:
        self._tmp.cleanup()

    def folder(self, readme: str, files: dict[str, bytes] | None = None) -> Path:
        (self.root / "README.md").write_text(readme, encoding="utf-8")
        for name, content in (files or {}).items():
            (self.root / name).write_bytes(content)
        return self.root

    def errors_for(self, readme: str, files: dict[str, bytes] | None = None) -> list[str]:
        errors: list[str] = []
        referenced.check_resource(self.folder(readme, files), "categoria/recurso", errors)
        return errors


class TestReferencedFiles(Fixture):
    def test_cita_un_archivo_que_existe(self) -> None:
        errors = self.errors_for("Usa `recurso.xml`.", {"recurso.xml": b"<a/>"})
        self.assertEqual(errors, [])

    def test_cita_un_archivo_que_falta(self) -> None:
        errors = self.errors_for("Usa `recurso.xml`.")
        self.assertEqual(len(errors), 1)
        self.assertIn("recurso.xml", errors[0])

    def test_avisa_del_nombre_con_otras_mayusculas(self) -> None:
        errors = self.errors_for("Usa `Recurso.xml`.", {"recurso.xml": b"<a/>"})
        self.assertEqual(len(errors), 1)
        self.assertIn("en Linux (CI) no coincide", errors[0])

    def test_detecta_enlace_relativo_roto(self) -> None:
        errors = self.errors_for("Ver [fuente](./origen.scl).")
        self.assertEqual(len(errors), 1)

    def test_no_pide_descargar_si_no_hay_artefacto(self) -> None:
        errors = self.errors_for("Descarga el archivo y ábrelo en TIA.")
        self.assertTrue(any("no tiene ninguno" in error for error in errors))

    def test_permite_descargar_si_hay_artefacto(self) -> None:
        errors = self.errors_for("Descarga el archivo `recurso.xml`.", {"recurso.xml": b"<a/>"})
        self.assertEqual(errors, [])

    def test_falta_readme(self) -> None:
        errors: list[str] = []
        referenced.check_resource(self.root, "categoria/vacia", errors)
        self.assertEqual(errors, ["Falta README: categoria/vacia"])


class TestValidateXml(Fixture):
    def test_xml_correcto(self) -> None:
        path = self.root / "ok.xml"
        path.write_bytes(b'<?xml version="1.0" encoding="utf-8"?><Document />')
        self.assertEqual(xml_check.check_xml(path), [])

    def test_xml_con_bom(self) -> None:
        path = self.root / "bom.xml"
        path.write_bytes(b"\xef\xbb\xbf<Document />")
        self.assertIn("BOM", " ".join(xml_check.check_xml(path)))

    def test_xml_mal_formado(self) -> None:
        path = self.root / "roto.xml"
        path.write_bytes(b"<Document>")
        self.assertIn("mal formado", " ".join(xml_check.check_xml(path)))

    def test_scl_con_ip_privada(self) -> None:
        path = self.root / "bloque.scl"
        path.write_text("// PLC en 192.168.0.10", encoding="utf-8")
        self.assertIn("IP privada", " ".join(xml_check.check_text(path)))

    def test_scl_con_ruta_de_usuario(self) -> None:
        path = self.root / "bloque.scl"
        path.write_text(r"// C:\Users\ingeniero\Proyectos\linea1", encoding="utf-8")
        self.assertIn("ruta de usuario", " ".join(xml_check.check_text(path)))


class TestFrontmatter(unittest.TestCase):
    def test_lee_listas_y_escalares(self) -> None:
        data = catalog.parse_frontmatter(
            "---\nname: UDT_Motor\ntags: [motor, control]\ndepends_on: []\n---\n# UDT_Motor\n"
        )
        self.assertEqual(data["name"], "UDT_Motor")
        self.assertEqual(data["tags"], ["motor", "control"])
        self.assertEqual(data["depends_on"], [])

    def test_ignora_comentarios(self) -> None:
        data = catalog.parse_frontmatter("---\nstatus: documented  # estado\n---\n")
        self.assertEqual(data["status"], "documented")

    def test_sin_frontmatter(self) -> None:
        self.assertIsNone(catalog.parse_frontmatter("# Solo texto\n"))

    def test_tagline_es_la_primera_cita(self) -> None:
        text = "---\nname: X\n---\n# X\n\n> Uno.\n> Dos.\n"
        self.assertEqual(catalog.extract_tagline(text), "Uno.")


class TestMatrixColumns(unittest.TestCase):
    def test_fuente(self) -> None:
        self.assertEqual(
            matrix.fmt_source(["scl", "xml"]),
            '<span class="badge badge--verified">✅ SCL + XML</span>',
        )
        self.assertEqual(
            matrix.fmt_source(["scl"]),
            '<span class="badge badge--verified">✅ SCL</span>',
        )
        self.assertEqual(
            matrix.fmt_source(["xml"]),
            '<span class="badge badge--verified">✅ XML</span>',
        )
        self.assertEqual(
            matrix.fmt_source(["xml-manual"]),
            '<span class="badge badge--imported">📦 XML a mano</span>',
        )
        self.assertEqual(
            matrix.fmt_source([]),
            '<span class="badge badge--documented">📝 Sin código</span>',
        )

    def test_evidencia_enlaza_al_fichero(self) -> None:
        rendered = matrix.fmt_evidence(
            {"path": "bloques-de-funcion/fb-x", "evidence": ["evidencia.json"]}
        )
        self.assertEqual(
            rendered, "[`evidencia.json`](./bloques-de-funcion/fb-x/evidencia.json)"
        )

    def test_sin_evidencia(self) -> None:
        self.assertEqual(matrix.fmt_evidence({"path": "x", "evidence": []}), "—")


class TestLocalLinks(Fixture):
    def write(self, name: str, content: str) -> None:
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding="utf-8")

    def test_ignora_dependencias_y_contenido_astro_generado(self) -> None:
        for folder in ("node_modules/pkg", "prototipo-astro/node_modules/pkg",
                       "prototipo-astro/src/content/docs", "prototipo-astro/dist",
                       "prototipo-astro/.astro", "_interno"):
            self.write(folder + "/README.md", "[roto](/ruta/virtual/)")
        self.write("README.md", "[ok](./archivo.txt)")
        self.write("archivo.txt", "ok")
        self.assertEqual(local_links.check_links(self.root), (1, []))

    def test_no_oculta_enlaces_propios(self) -> None:
        self.write("README.md", "[roto](./no-existe.md)")
        self.write("prototipo-astro/scripts/README.md", "[roto](./otro.md)")
        checked, errors = local_links.check_links(self.root)
        self.assertEqual(checked, 2)
        self.assertEqual(len(errors), 2)
        self.assertTrue(any("no-existe.md" in error for error in errors))
        self.assertTrue(any("otro.md" in error for error in errors))

    def test_enlaces_externos_y_codigo_no_se_tratan_como_archivos(self) -> None:
        self.write("README.md", "[web](https://example.com)\n[ancla](#a)\n```\n[x](no.md)\n```\n")
        self.assertEqual(local_links.check_links(self.root), (0, []))


if __name__ == "__main__":
    unittest.main(verbosity=2)
