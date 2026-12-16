#!/usr/bin/env python3
"""Read-only validation of the exact GitHub Actions static-candidate ZIP.

The caller must separately authenticate run/repo/SHA, gates and expected ZIP digest.
No extraction or deployment is performed.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
import stat
import zipfile

MANIFEST = 'reports/dist-sha256.txt'
REQUIRED = {'dist/index.html','dist/404.html','dist/sitemap-index.xml',
            'dist/pagefind/pagefind-entry.json','dist/downloads-manifest.json',
            'dist/LICENSE.txt','dist/THIRD-PARTY-NOTICES.txt'}


def verify(path, expected_digest):
    if not re.fullmatch(r'[a-fA-F0-9]{64}', expected_digest):
        raise ValueError('Expected SHA-256 must contain exactly 64 hex digits')
    with path.open('rb') as f:
        digest = hashlib.file_digest(f, 'sha256').hexdigest()
    if digest != expected_digest.lower():
        raise ValueError('ZIP SHA-256 does not match approved artifact')
    with zipfile.ZipFile(path) as archive:
        names = set()
        portable_names = set()
        for info in archive.infolist():
            name = info.filename
            if info.is_dir():
                raise ValueError(f'Unexpected directory record: {name}')
            parts = name.split('/')
            mode = stat.S_IFMT(info.external_attr >> 16)
            if (info.orig_filename != name or '\\' in name or ':' in name
                    or any(x in ('', '.', '..') or x.rstrip(' .') != x for x in parts)
                    or any(ord(c) < 32 for c in name)
                    or name.casefold() in portable_names or mode not in (0, stat.S_IFREG)
                    or (not name.startswith('dist/') and name != MANIFEST)):
                raise ValueError(f'Unsafe or unexpected ZIP member: {name}')
            names.add(name)
            portable_names.add(name.casefold())
        for name in names:
            parts = name.split('/')
            if any('/'.join(parts[:i]).casefold() in portable_names for i in range(1,len(parts))):
                raise ValueError(f'File/directory collision: {name}')
        if MANIFEST not in names or not REQUIRED <= names:
            raise ValueError('Required public files or manifest missing')
        hashes = {}
        for line in archive.read(MANIFEST).decode('utf-8').splitlines():
            match = re.fullmatch(r'([a-f0-9]{64})  (dist/.+)', line)
            if not match or match[2] in hashes:
                raise ValueError('Malformed or duplicate manifest entry')
            hashes[match[2]] = match[1]
        if set(hashes) != names - {MANIFEST}:
            raise ValueError('Manifest and ZIP file sets differ')
        for name, approved in hashes.items():
            with archive.open(name) as f:
                actual = hashlib.file_digest(f, 'sha256').hexdigest()
            if actual != approved:
                raise ValueError(f'File SHA-256 mismatch: {name}')
        # Reading all files above also validates the archive's CRCs.
        return {'zipSha256':digest,'verifiedFiles':len(hashes),
                'htmlFiles':sum(x.endswith('.html') for x in hashes),
                'bytes':sum(archive.getinfo(x).file_size for x in hashes)}

if __name__ == '__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('zip',type=Path)
    parser.add_argument('--sha256',required=True,help='Trusted SHA-256 of the approved Actions artifact')
    args=parser.parse_args()
    try:
        print(json.dumps(verify(args.zip,args.sha256),indent=2))
    except (ValueError,OSError,zipfile.BadZipFile) as e:
        parser.exit(1,f'FAIL: {e}\n')
