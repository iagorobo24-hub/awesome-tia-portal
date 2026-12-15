"""Regression tests for generated Markdown presentation (not SCL compilation)."""
import importlib.util
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location("generator", Path(__file__).with_name("generate-content-from-readmes.py"))
generator = importlib.util.module_from_spec(spec)
spec.loader.exec_module(generator)
normalize = generator.normalize_body_for_web

class MarkdownPresentationTests(unittest.TestCase):
    def test_scl_body_preserved(self):
        source = "# Recurso\n\n```scl\n#literal\nVAR_INPUT\n  Valor : Real;\nEND_VAR\n```\n# Final\n"
        self.assertEqual(normalize(source), "## Recurso\n\n```text\n#literal\nVAR_INPUT\n  Valor : Real;\nEND_VAR\n```\n## Final\n")
    def test_tilde_and_case(self):
        self.assertEqual(normalize("~~~SCL\n# valor\n~~~\n# Título\n"), "~~~text\n# valor\n~~~\n## Título\n")
    def test_nested_fences_and_other_languages(self):
        source = "````markdown\n```scl\n# inside\n```\n````\n```python\n# code\n```\n# outside\n"
        self.assertEqual(normalize(source), source.replace("# outside", "## outside"))
    def test_marker_with_info_does_not_close(self):
        source = "```text\n```scl\n# still code\n```\n# heading\n"
        self.assertEqual(normalize(source), source.replace("# heading", "## heading"))

if __name__ == "__main__":
    unittest.main(verbosity=2)
