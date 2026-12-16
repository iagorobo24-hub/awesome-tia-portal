#!/usr/bin/env python3
"""Reconcile generated sitemap with actual canonical/index policy."""
import argparse
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import quote, urlsplit, unquote
import xml.etree.ElementTree as ET

NS = 'http://www.sitemaps.org/schemas/sitemap/0.9'
ET.register_namespace('', NS)


class Head(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.in_head = False
        self.canonicals = []
        self.robots = []
        self.meta = {}
        self.title = ''
        self.in_title = False
        self.in_json = False
        self.jsonld = []
        self.lang = ''

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'html':
            self.lang = attrs.get('lang') or ''
        if tag == 'head':
            self.in_head = True
        if not self.in_head:
            return
        if tag == 'title':
            self.in_title = True
        if tag == 'script' and attrs.get('type') == 'application/ld+json':
            self.in_json = True
            self.jsonld.append('')
        if tag == 'link' and 'canonical' in (attrs.get('rel') or '').lower().split():
            self.canonicals.append(attrs.get('href') or '')
        if tag == 'meta':
            key = (attrs.get('name') or attrs.get('property') or '').lower()
            value = attrs.get('content') or ''
            self.meta.setdefault(key, []).append(value)
            if key == 'robots':
                self.robots.extend(value.lower().replace(',', ' ').split())

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_json:
            self.jsonld[-1] += data

    def handle_endtag(self, tag):
        if tag == 'title':
            self.in_title = False
        if tag == 'script':
            self.in_json = False
        if tag == 'head':
            self.in_head = False


def inventory(dist, site):
    expected, excluded = {}, set()
    for path in sorted(dist.rglob('*.html')):
        rel = path.relative_to(dist).as_posix()
        route = rel[:-len('index.html')] if path.name == 'index.html' else rel
        url = site + quote(route, safe='/')
        head = Head()
        head.feed(path.read_text(encoding='utf-8'))
        if {'noindex', 'none'}.intersection(head.robots):
            excluded.add(url)
            if head.canonicals and head.canonicals != [url]:
                raise ValueError(f'Unexpected canonical on excluded page: {rel}')
        else:
            if head.canonicals != [url]:
                raise ValueError(f'Expected exactly one self-canonical: {rel}: {head.canonicals!r}, expected {url}')
            expected[url] = head
    if not expected:
        raise ValueError('No indexable HTML pages')
    return expected, excluded


def audit_metadata(dist, site, expected):
    titles, descriptions = Counter(), Counter()
    for url, head in expected.items():
        def one(key):
            values = head.meta.get(key, [])
            if len(values) != 1 or not values[0].strip():
                raise ValueError(f'Missing or duplicate {key}: {url}')
            return values[0]

        title = head.title.strip()
        description = one('description')
        if not title or head.lang != 'es':
            raise ValueError(f'Missing title or unexpected language: {url}')
        titles[title] += 1
        descriptions[description] += 1
        for key, value in {
            'og:url': url, 'og:title': title, 'og:description': description,
            'twitter:title': title, 'twitter:description': description,
            'twitter:card': 'summary_large_image', 'og:locale': 'es_ES',
        }.items():
            if one(key) != value:
                raise ValueError(f'Metadata mismatch {key}: {url}')
        image = one('og:image')
        if not image.startswith(site) or not (dist / unquote(image[len(site):])).is_file():
            raise ValueError(f'Social image missing: {url}')
        if one('twitter:image') != image:
            raise ValueError(f'Twitter image mismatch: {url}')
        if len(head.jsonld) != 1:
            raise ValueError(f'Expected one JSON-LD graph: {url}')
        graph = json.loads(head.jsonld[0])
        if graph.get('@context') != 'https://schema.org':
            raise ValueError(f'Invalid JSON-LD context: {url}')
        nodes = graph.get('@graph', [])
        types = {node.get('@type'): node for node in nodes}
        if len(types) != len(nodes) or set(types) - {'WebSite', 'WebPage', 'BreadcrumbList'}:
            raise ValueError(f'Invalid graph types: {url}')
        page, website = types.get('WebPage', {}), types.get('WebSite', {})
        if (page.get('url'), page.get('name'), page.get('description'), page.get('inLanguage')) != (url, title, description, 'es'):
            raise ValueError(f'WebPage mismatch: {url}')
        if website.get('url') != site or page.get('isPartOf', {}).get('@id') != website.get('@id'):
            raise ValueError(f'WebSite mismatch: {url}')
        if 'BreadcrumbList' in types:
            crumbs = types['BreadcrumbList'].get('itemListElement', [])
            if len(crumbs) < 2 or [c.get('position') for c in crumbs] != list(range(1, len(crumbs)+1)):
                raise ValueError(f'Invalid breadcrumbs: {url}')
            if crumbs[-1].get('item') != url or any(
                c.get('@type') != 'ListItem' or c.get('item') not in expected or not c.get('name')
                for c in crumbs
            ):
                raise ValueError(f'Breadcrumb destination mismatch: {url}')
    if any(v != 1 for v in titles.values()) or any(v != 1 for v in descriptions.values()):
        raise ValueError('Duplicate indexable title or description')


def reconcile(dist, site, fix=False, metadata=False):
    if not site.endswith('/') or urlsplit(site).scheme != 'https' or not urlsplit(site).netloc:
        raise ValueError('Site must be an absolute HTTPS base ending in /')
    expected, excluded = inventory(dist, site)
    if metadata:
        audit_metadata(dist, site, expected)
    index = ET.parse(dist / 'sitemap-index.xml').getroot()
    if index.tag != f'{{{NS}}}sitemapindex':
        raise ValueError('Unexpected sitemap index root')
    locations = [x.text for x in index.findall(f'{{{NS}}}sitemap/{{{NS}}}loc')]
    if not locations or len(set(locations)) != len(locations):
        raise ValueError('Missing or duplicate sitemap files')
    found = Counter()
    pending = []
    for loc in locations:
        if not loc or not loc.startswith(site):
            raise ValueError(f'Unexpected sitemap file URL: {loc}')
        rel = loc[len(site):]
        if not rel.startswith('sitemap-') or not rel.endswith('.xml') or '/' in rel or '?' in rel or '#' in rel:
            raise ValueError(f'Unexpected sitemap filename: {rel}')
        path = dist / rel
        tree = ET.parse(path)
        root = tree.getroot()
        if root.tag != f'{{{NS}}}urlset':
            raise ValueError(f'Unexpected sitemap root: {rel}')
        removed = 0
        for entry in list(root):
            urls = entry.findall(f'{{{NS}}}loc')
            if entry.tag != f'{{{NS}}}url' or len(urls) != 1 or not urls[0].text:
                raise ValueError(f'Malformed entry: {rel}')
            url = urls[0].text
            found[url] += 1
            if url in excluded and fix:
                root.remove(entry)
                removed += 1
        if removed:
            pending.append((path, tree, removed))
    duplicates = sorted(url for url, count in found.items() if count != 1)
    missing = sorted(expected.keys() - found.keys())
    unexpected = sorted(found.keys() - expected.keys() - (excluded if fix else set()))
    if duplicates or missing or unexpected:
        raise ValueError(f'Sitemap mismatch: duplicates={duplicates}; missing={missing}; unexpected={unexpected}')
    for path, tree, _ in pending:
        tree.write(path, encoding='utf-8', xml_declaration=True)
    return {'indexable': len(expected), 'excluded': len(excluded), 'removed': sum(n for _, _, n in pending)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--dist', type=Path, default=Path('dist'))
    parser.add_argument('--site', required=True)
    parser.add_argument('--fix', action='store_true')
    parser.add_argument('--metadata', action='store_true')
    args = parser.parse_args()
    print('SEO sitemap:', reconcile(args.dist, args.site, args.fix, args.metadata))


if __name__ == '__main__':
    main()
