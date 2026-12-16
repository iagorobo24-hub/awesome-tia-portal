import tempfile
import unittest
from pathlib import Path
from seo_sitemap import reconcile, NS

SITE = 'https://example.test/portal/'


class SitemapTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.dist = Path(self.temp.name)
        (self.dist / 'index.html').write_text(f'<html><head><link rel="canonical" href="{SITE}"></head></html>')
        (self.dist / 'private').mkdir()
        (self.dist / 'private/index.html').write_text('<html><head><meta name="robots" content="NOINDEX, follow"></head></html>')
        (self.dist / 'sitemap-index.xml').write_text(f'<sitemapindex xmlns="{NS}"><sitemap><loc>{SITE}sitemap-0.xml</loc></sitemap></sitemapindex>')

    def sitemap(self, urls):
        entries = ''.join(f'<url><loc>{u}</loc></url>' for u in urls)
        path = self.dist / 'sitemap-0.xml'
        path.write_text(f'<urlset xmlns="{NS}">{entries}</urlset>')
        return path

    def test_removes_only_noindex_and_is_idempotent(self):
        path = self.sitemap([SITE, SITE+'private/'])
        with self.assertRaisesRegex(ValueError, 'unexpected'):
            reconcile(self.dist, SITE)
        self.assertEqual(reconcile(self.dist, SITE, True)['removed'], 1)
        original = path.read_bytes()
        self.assertEqual(reconcile(self.dist, SITE)['indexable'], 1)
        self.assertEqual(reconcile(self.dist, SITE, True)['removed'], 0)
        self.assertEqual(path.read_bytes(), original)

    def test_missing_duplicate_and_unknown_urls_fail_without_mutation(self):
        for urls in [[SITE+'private/'], [SITE, SITE], [SITE, SITE+'unknown/']]:
            with self.subTest(urls=urls):
                path = self.sitemap(urls)
                before = path.read_bytes()
                with self.assertRaises(ValueError):
                    reconcile(self.dist, SITE, True)
                self.assertEqual(path.read_bytes(), before)

    def test_canonical_mismatch_and_metadata_fail(self):
        self.sitemap([SITE])
        with self.assertRaisesRegex(ValueError, 'description'):
            reconcile(self.dist, SITE, metadata=True)
        (self.dist / 'index.html').write_text('<html><head></head></html>')
        with self.assertRaisesRegex(ValueError, 'canonical'):
            reconcile(self.dist, SITE, True)


if __name__ == '__main__':
    unittest.main()
