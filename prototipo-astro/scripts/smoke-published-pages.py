"""Compare deployed bytes to the frozen, verified public candidate.
No network destination outside the approved Pages site is followed.
"""
import argparse
import concurrent.futures
import hashlib
import pathlib
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = 'https://iagorobo24-hub.github.io/awesome-tia-portal/'


class SameSiteRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not newurl.startswith(BASE):
            raise ValueError(f'Unexpected redirect outside the approved site: {newurl}')
        return super().redirect_request(req, fp, code, msg, headers, newurl)


OPENER = urllib.request.build_opener(SameSiteRedirect())


def get(path, range_header=None):
    url = BASE + urllib.parse.quote(path, safe='/')
    headers = {'Accept-Encoding': 'identity', 'Cache-Control': 'no-cache',
               'User-Agent': 'Awesome-TIA-release-verification/1.0'}
    if range_header:
        headers['Range'] = range_header
    try:
        with OPENER.open(urllib.request.Request(url, headers=headers), timeout=30) as resp:
            return resp.status, resp.read(), dict(resp.headers)
    except urllib.error.HTTPError as error:
        return error.code, error.read(), dict(error.headers)


def verify_entry(item):
    path, digest = item
    urlpath = path.removeprefix('dist/')
    if urlpath == 'index.html':
        urlpath = ''
    elif urlpath.endswith('/index.html'):
        urlpath = urlpath.removesuffix('index.html')
    status, data, headers = get(urlpath)
    actual = hashlib.sha256(data).hexdigest()
    if status != 200 or actual != digest:
        return (path, status, actual)
    return None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest',type=pathlib.Path)
    args = parser.parse_args()
    entries = {}
    for line in args.manifest.read_text(encoding='utf-8').splitlines():
        digest,path = line.split('  ',1)
        if not path.startswith('dist/') or path in entries:
            raise ValueError('Invalid manifest')
        entries[path] = digest
    if not entries:
        raise ValueError('Empty manifest')
    # Allow bounded propagation; do not treat an old root as successful deployment.
    for attempt in range(24):
        try:
            if verify_entry(('dist/index.html',entries['dist/index.html'])) is None:
                break
        except (OSError,ValueError):
            pass
        time.sleep(5)
    else:
        raise RuntimeError('Published root did not converge to the approved digest')
    # GitHub Pages custom 404 must be returned at status 404 for an unknown route.
    status, body, _ = get('__awesome_tia_release_nonexistent__/')
    if status != 404 or hashlib.sha256(body).hexdigest() != entries['dist/404.html']:
        raise RuntimeError('Custom 404 status/content did not match')
    # 404.html itself is represented by that stronger check.
    checks = [(p,d) for p,d in entries.items() if p != 'dist/404.html']
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        failures = [r for r in pool.map(verify_entry, checks) if r]
    for failure in failures:
        print('FAIL',failure)
    if failures:
        raise RuntimeError(f'{len(failures)} public payload mismatches')
    for p in entries:
        if p.endswith('.mp4'):
            status, data, headers = get(p.removeprefix('dist/'),'bytes=0-127')
            if status != 206 or len(data)!=128:
                raise RuntimeError(f'MP4 byte range failed: {p}, HTTP {status}')
    print(f'Public payload verified: {len(entries)}/{len(entries)} hashes, custom 404 and MP4 ranges')


if __name__ == '__main__':
    main()
