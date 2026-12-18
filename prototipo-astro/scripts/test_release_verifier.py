"""Synthetic positive and negative checks for publication artifact verification."""
import hashlib
import importlib.util
from pathlib import Path
import stat
import tempfile
import unittest
import warnings
import zipfile

spec = importlib.util.spec_from_file_location('verifier', Path(__file__).with_name('verify-web-candidate.py'))
verifier = importlib.util.module_from_spec(spec)
spec.loader.exec_module(verifier)


class ReleaseVerifierTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.path = Path(self.temp.name) / 'candidate.zip'
        self.files = {name: b'public candidate\n' for name in sorted(verifier.REQUIRED)}

    def make(self, files=None, manifest=None, extras=()):
        files = self.files if files is None else files
        if manifest is None:
            manifest = ''.join(f'{hashlib.sha256(data).hexdigest()}  {name}\n' for name,data in sorted(files.items()))
        with warnings.catch_warnings():
            warnings.simplefilter('ignore', UserWarning)
            with zipfile.ZipFile(self.path, 'w', compression=zipfile.ZIP_STORED) as z:
                for name,data in files.items():
                    z.writestr(name,data)
                z.writestr(verifier.MANIFEST,manifest)
                for name,data in extras:
                    if isinstance(name,str) and '\\' in name:
                        info = zipfile.ZipInfo(name)
                        info.filename = name
                        z.writestr(info,data)
                    else:
                        z.writestr(name,data)
        return self.digest()

    def digest(self):
        return hashlib.sha256(self.path.read_bytes()).hexdigest()

    def rejects(self, digest, pattern):
        with self.assertRaisesRegex((ValueError, zipfile.BadZipFile), pattern):
            verifier.verify(self.path,digest)

    def test_exact_candidate(self):
        report = verifier.verify(self.path,self.make())
        self.assertEqual(report['verifiedFiles'],len(self.files))
        self.assertEqual(report['htmlFiles'],2)

    def test_wrong_digest(self):
        self.make()
        self.rejects('0'*64,'ZIP SHA-256')
        self.rejects('bad','64 hex')

    def test_extra_unlisted_file(self):
        self.rejects(self.make(extras=[('dist/unlisted.txt',b'x')]),'file sets differ')

    def test_missing_required_file(self):
        files = self.files.copy()
        del files['dist/index.html']
        self.rejects(self.make(files=files),'Required public files')

    def test_manifest_digest_mismatch(self):
        manifest = ''.join(f'{"0"*64}  {name}\n' for name in sorted(self.files))
        self.rejects(self.make(manifest=manifest),'File SHA-256 mismatch')

    def test_duplicate_manifest_entry(self):
        name = next(iter(self.files))
        line = f'{hashlib.sha256(self.files[name]).hexdigest()}  {name}\n'
        self.rejects(self.make(manifest=line*2),'duplicate manifest')

    def test_duplicate_zip_member(self):
        self.rejects(self.make(extras=[('dist/index.html',b'x')]),'Unsafe or unexpected')

    def test_traversal_and_unsafe_paths(self):
        for name in ['dist/../evil','/dist/evil','dist/evil\\x','dist/C:evil','dist/evil.','dist/evil ']:
            with self.subTest(name=name):
                self.rejects(self.make(extras=[(name,b'x')]),'Unsafe or unexpected')

    def test_case_collision(self):
        self.rejects(self.make(extras=[('dist/INDEX.HTML',b'x')]),'Unsafe or unexpected')

    def test_directory_collision(self):
        self.rejects(self.make(extras=[('dist/index.html/child',b'x')]),'File/directory collision')

    def test_symlink(self):
        info = zipfile.ZipInfo('dist/link')
        info.create_system = 3
        info.external_attr = (stat.S_IFLNK | 0o777) << 16
        self.rejects(self.make(extras=[(info,b'index.html')]),'Unsafe or unexpected')

    def test_crc(self):
        self.make()
        data = self.path.read_bytes().replace(b'public candidate\n',b'public candidatE\n',1)
        self.path.write_bytes(data)
        self.rejects(self.digest(),'Bad CRC')


if __name__ == '__main__':
    unittest.main()
