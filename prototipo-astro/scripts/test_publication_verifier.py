#!/usr/bin/env python3
"""Pruebas positivas y negativas de verify-publication.py (sin red)."""
from __future__ import annotations

import copy
import hashlib
import importlib.util
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
import zipfile

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('verify_publication', HERE / 'verify-publication.py')
vp = importlib.util.module_from_spec(spec)
spec.loader.exec_module(vp)
verifier = vp._verifier_module()

REPO = 'iagorobo24-hub/awesome-tia-portal'
SHA_A = 'a' * 40
SHA_B = 'b' * 40
ZIP_FILES = {name: f'public candidate {name}\n'.encode() for name in sorted(verifier.REQUIRED)}


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def make_zip(path: Path, files: dict[str, bytes] | None = None) -> dict:
    files = ZIP_FILES if files is None else files
    manifest = ''.join(
        f'{sha256_bytes(data)}  {name}\n' for name, data in sorted(files.items())
    ).encode()
    with zipfile.ZipFile(path, 'w', compression=zipfile.ZIP_STORED) as archive:
        for name, data in sorted(files.items()):
            archive.writestr(name, data)
        archive.writestr('reports/dist-sha256.txt', manifest)
    data = path.read_bytes()
    return {
        'zipSha256': sha256_bytes(data),
        'size': len(data),
        'manifestSha256': sha256_bytes(manifest),
        'verifiedFiles': len(files),
        'htmlFiles': sum(name.endswith('.html') for name in files),
        'verifiedBytes': sum(len(data) for data in files.values()),
    }


def git(root: Path, *args: str) -> str:
    result = subprocess.run(
        ['git', '-C', str(root), *args], check=True,
        capture_output=True, text=True, encoding='utf-8',
    )
    return result.stdout.strip()


def make_repo(root: Path, *, unapproved_change: bool = False) -> tuple[str, str]:
    git(root, 'init', '-q')
    git(root, 'config', 'user.email', 'test@example.invalid')
    git(root, 'config', 'user.name', 'Test')
    (root / 'base.txt').write_text('base\n', encoding='utf-8')
    git(root, 'add', 'base.txt')
    git(root, 'commit', '-qm', 'base')
    candidate = git(root, 'rev-parse', 'HEAD')
    if unapproved_change:
        target = root / 'prototipo-astro' / 'package.json'
    else:
        target = root / 'prototipo-astro' / 'CONTINUIDAD.md'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text('change\n', encoding='utf-8')
    git(root, 'add', target.relative_to(root).as_posix())
    git(root, 'commit', '-qm', 'after candidate')
    return candidate, git(root, 'rev-parse', 'HEAD')


class PublicationFixtures(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.zip_path = self.root / 'candidate.zip'
        self.stats = make_zip(self.zip_path)
        self.zip_sha = self.stats['zipSha256']
        self.repo_root = self.root / 'repo'
        self.repo_root.mkdir()
        self.candidate_sha, self.head_sha = make_repo(self.repo_root)
        self.repo_doc = {
            'id': 1209461821, 'full_name': REPO, 'default_branch': 'main',
            'archived': False, 'disabled': False, 'private': False,
        }
        self.pages_doc = {
            'build_type': 'workflow', 'https_enforced': True, 'cname': None,
            'html_url': vp.EXPECTED_PAGES_URL, 'status': 'built', 'public': True,
        }

    def run_doc(self, *, run_id=111, path=vp.VALIDATE_WORKFLOW, sha=None,
                event='push', conclusion='success', status='completed', **overrides):
        doc = {
            'id': run_id, 'path': path, 'head_sha': sha or self.candidate_sha,
            'event': event, 'head_branch': 'main', 'status': status,
            'conclusion': conclusion,
            'head_repository': {'full_name': REPO},
            'repository': {'full_name': REPO},
        }
        doc.update(overrides)
        return doc

    def jobs_doc(self, *, run_id=111, names=None, conclusion='success',
                 status='completed', run_mismatch=False):
        names = names or list(vp.REQUIRED_VALIDATION_JOBS)
        jobs = []
        for index, name in enumerate(names):
            jobs.append({
                'id': index + 1, 'name': name,
                'run_id': run_id + (1 if run_mismatch else 0),
                'status': status, 'conclusion': conclusion,
            })
        return {'total_count': len(jobs), 'jobs': jobs}

    def runs_list(self, run_doc):
        return {'total_count': 1, 'workflow_runs': [run_doc]}

    def candidate_kwargs(self):
        return {
            'repo_doc': self.repo_doc,
            'pages_doc': self.pages_doc,
            'validation_run': self.run_doc(run_id=111),
            'validation_jobs': self.jobs_doc(run_id=111),
            'check_runs_doc': self.runs_list(
                self.run_doc(run_id=222, path=vp.CHECK_WORKFLOW)
            ),
            'estilo_runs_doc': self.runs_list(
                self.run_doc(run_id=333, path=vp.ESTILO_WORKFLOW)
            ),
            'artifact_doc': {
                'id': 444, 'name': vp.EXPECTED_ARTIFACT_NAME,
                'expired': False, 'digest': f'sha256:{self.zip_sha}',
                'size_in_bytes': self.stats['size'],
                'workflow_run': {
                    'id': 111, 'repository_id': 1209461821,
                    'head_sha': self.candidate_sha, 'head_branch': 'main',
                },
            },
            'zip_path': self.zip_path,
            'repo': REPO,
            'sha': self.candidate_sha,
            'run_id': '111',
            'artifact_id': '444',
            'zip_sha': self.zip_sha,
            'repo_root': self.repo_root,
            'output_dir': self.root / 'out-candidate',
        }

    def assert_rejects(self, pattern, func, kwargs):
        with self.assertRaisesRegex(vp.VerificationError, pattern):
            func(**kwargs)


class CandidateVerificationTests(PublicationFixtures):
    def test_positive_candidate_verifies_and_extracts(self):
        summary = vp.verify_candidate_payload(**self.candidate_kwargs())
        self.assertEqual(summary['mode'], 'candidate')
        self.assertEqual(summary['candidateSha'], self.candidate_sha)
        self.assertEqual(summary['validationRun'], 111)
        self.assertEqual(summary['checkResourcesRun'], 222)
        self.assertEqual(summary['estiloRun'], 333)
        self.assertEqual(summary['artifactId'], 444)
        self.assertEqual(summary['verifiedFiles'], self.stats['verifiedFiles'])
        self.assertEqual(summary['manifestSha256'], self.stats['manifestSha256'])
        out = self.root / 'out-candidate'
        self.assertTrue((out / 'dist' / 'index.html').is_file())
        self.assertTrue((out / 'reports' / 'dist-sha256.txt').is_file())

    def test_rejects_wrong_validation_sha(self):
        kw = self.candidate_kwargs()
        kw['validation_run']['head_sha'] = 'c' * 40
        self.assert_rejects('head SHA mismatch', vp.verify_candidate_payload, kw)

    def test_rejects_skipped_reproducibility_job(self):
        kw = self.candidate_kwargs()
        kw['validation_jobs'] = self.jobs_doc(
            names=['web', 'Independent runner reproducibility'], conclusion='skipped'
        )
        self.assert_rejects('did not succeed', vp.verify_candidate_payload, kw)

    def test_rejects_missing_required_job(self):
        kw = self.candidate_kwargs()
        kw['validation_jobs'] = self.jobs_doc(names=['web'])
        self.assert_rejects('missing required jobs', vp.verify_candidate_payload, kw)

    def test_rejects_job_from_other_run(self):
        kw = self.candidate_kwargs()
        kw['validation_jobs'] = self.jobs_doc(run_id=111, run_mismatch=True)
        self.assert_rejects('run_id mismatch', vp.verify_candidate_payload, kw)

    def test_rejects_failed_resource_run(self):
        kw = self.candidate_kwargs()
        kw['check_runs_doc'] = self.runs_list(
            self.run_doc(run_id=222, path=vp.CHECK_WORKFLOW, conclusion='failure')
        )
        self.assert_rejects('not success', vp.verify_candidate_payload, kw)

    def test_rejects_duplicate_resource_runs(self):
        kw = self.candidate_kwargs()
        run = self.run_doc(run_id=222, path=vp.CHECK_WORKFLOW)
        kw['check_runs_doc'] = {'total_count': 2, 'workflow_runs': [run, dict(run, id=223)]}
        self.assert_rejects('exactly one push run', vp.verify_candidate_payload, kw)

    def test_rejects_artifact_expired(self):
        kw = self.candidate_kwargs()
        kw['artifact_doc']['expired'] = True
        self.assert_rejects('expired', vp.verify_candidate_payload, kw)

    def test_rejects_artifact_digest_mismatch(self):
        kw = self.candidate_kwargs()
        kw['artifact_doc']['digest'] = 'sha256:' + '0' * 64
        self.assert_rejects('artifact digest mismatch', vp.verify_candidate_payload, kw)

    def test_rejects_artifact_run_mismatch(self):
        kw = self.candidate_kwargs()
        kw['artifact_doc']['workflow_run']['id'] = 999
        self.assert_rejects('workflow_run.id', vp.verify_candidate_payload, kw)

    def test_rejects_artifact_size_mismatch(self):
        kw = self.candidate_kwargs()
        kw['artifact_doc']['size_in_bytes'] += 1
        self.assert_rejects('ZIP size mismatch', vp.verify_candidate_payload, kw)

    def test_rejects_unapproved_post_candidate_change(self):
        other_repo = self.root / 'repo-unapproved'
        other_repo.mkdir()
        candidate, _ = make_repo(other_repo, unapproved_change=True)
        kw = self.candidate_kwargs()
        kw['repo_root'] = other_repo
        kw['sha'] = candidate
        kw['validation_run']['head_sha'] = candidate
        kw['check_runs_doc']['workflow_runs'][0]['head_sha'] = candidate
        kw['estilo_runs_doc']['workflow_runs'][0]['head_sha'] = candidate
        kw['artifact_doc']['workflow_run']['head_sha'] = candidate
        self.assert_rejects('unapproved build input change', vp.verify_candidate_payload, kw)

    def test_rejects_non_ancestor_candidate(self):
        kw = self.candidate_kwargs()
        kw['sha'] = 'f' * 40
        kw['validation_run']['head_sha'] = 'f' * 40
        kw['check_runs_doc']['workflow_runs'][0]['head_sha'] = 'f' * 40
        kw['estilo_runs_doc']['workflow_runs'][0]['head_sha'] = 'f' * 40
        kw['artifact_doc']['workflow_run']['head_sha'] = 'f' * 40
        self.assert_rejects('not present in checkout', vp.verify_candidate_payload, kw)

    def test_rejects_tampered_zip(self):
        kw = self.candidate_kwargs()
        tampered = bytearray(self.zip_path.read_bytes())
        tampered[-1] ^= 0xFF
        bad_zip = self.root / 'bad.zip'
        bad_zip.write_bytes(tampered)
        kw['zip_path'] = bad_zip
        self.assert_rejects('ZIP SHA-256|Bad CRC|malformed', vp.verify_candidate_payload, kw)

    def test_rejects_wrong_pages_config(self):
        kw = self.candidate_kwargs()
        kw['pages_doc']['https_enforced'] = False
        self.assert_rejects('HTTPS', vp.verify_candidate_payload, kw)

    def test_rejects_existing_output_dir(self):
        kw = self.candidate_kwargs()
        kw['output_dir'].mkdir()
        self.assert_rejects('already exists', vp.verify_candidate_payload, kw)


class RollbackVerificationTests(PublicationFixtures):
    def setUp(self):
        super().setUp()
        self.evidence_path = self.root / 'evidence.json'
        evidence = {
            'schema': 1,
            'kind': 'archived-public-candidate',
            'repository': REPO,
            'release_tag': 'web-2026-12-18',
            'candidate_sha': self.candidate_sha,
            'validation_run': 111,
            'artifact_id': 444,
            'artifact_name': vp.EXPECTED_ARTIFACT_NAME,
            'artifact_digest': f'sha256:{self.zip_sha}',
            'artifact_size_bytes': self.stats['size'],
            'check_resources_run': 222,
            'estilo_run': 333,
            'deploy_run': 555,
            'zip_asset': 'awesome-tia-portal-web-2026-12-18.zip',
            'zip_sha256': self.zip_sha,
            'manifest_sha256': self.stats['manifestSha256'],
            'verified_files': self.stats['verifiedFiles'],
            'html_files': self.stats['htmlFiles'],
            'verified_bytes': self.stats['verifiedBytes'],
        }
        self.evidence = evidence
        self.evidence_path.write_text(json.dumps(evidence, indent=2) + '\n', encoding='utf-8')
        self.evidence_sha = sha256_bytes(self.evidence_path.read_bytes())
        self.zip_asset_name = 'awesome-tia-portal-web-2026-12-18.zip'
        self.evidence_asset_name = 'publication-evidence-web-2026-12-18.json'

    def rollback_kwargs(self):
        return {
            'repo_doc': self.repo_doc,
            'pages_doc': self.pages_doc,
            'release_doc': {
                'tag_name': 'web-2026-12-18', 'draft': False, 'prerelease': False,
                'assets': [
                    {
                        'id': 701, 'name': self.zip_asset_name, 'state': 'uploaded',
                        'size': self.stats['size'], 'digest': f'sha256:{self.zip_sha}',
                    },
                    {
                        'id': 702, 'name': self.evidence_asset_name, 'state': 'uploaded',
                        'size': self.evidence_path.stat().st_size,
                        'digest': f'sha256:{self.evidence_sha}',
                    },
                ],
            },
            'zip_asset_doc': {
                'id': 701, 'name': self.zip_asset_name, 'state': 'uploaded',
                'size': self.stats['size'], 'digest': f'sha256:{self.zip_sha}',
            },
            'evidence_asset_doc': {
                'id': 702, 'name': self.evidence_asset_name, 'state': 'uploaded',
                'size': self.evidence_path.stat().st_size,
                'digest': f'sha256:{self.evidence_sha}',
            },
            'zip_path': self.zip_path,
            'evidence_path': self.evidence_path,
            'evidence': copy.deepcopy(self.evidence),
            'validation_run': self.run_doc(run_id=111),
            'validation_jobs': self.jobs_doc(run_id=111),
            'check_run': self.run_doc(run_id=222, path=vp.CHECK_WORKFLOW),
            'estilo_run': self.run_doc(run_id=333, path=vp.ESTILO_WORKFLOW),
            'deploy_run': self.run_doc(
                run_id=555, path=vp.PUBLISH_WORKFLOW,
                sha='d' * 40, event='workflow_dispatch',
            ),
            'deploy_jobs': {
                'jobs': [
                    {'name': name, 'run_id': 555, 'status': 'completed', 'conclusion': 'success'}
                    for name in vp.REQUIRED_DEPLOY_JOBS
                ]
            },
            'repo': REPO,
            'release_tag': 'web-2026-12-18',
            'zip_sha': self.zip_sha,
            'repo_root': self.repo_root,
            'output_dir': self.root / 'out-rollback',
        }

    def test_positive_rollback_verifies_archived_zip(self):
        summary = vp.verify_rollback_payload(**self.rollback_kwargs())
        self.assertEqual(summary['mode'], 'rollback')
        self.assertEqual(summary['releaseTag'], 'web-2026-12-18')
        self.assertEqual(summary['candidateSha'], self.candidate_sha)
        self.assertEqual(summary['deployRun'], 555)
        self.assertEqual(summary['manifestSha256'], self.stats['manifestSha256'])
        self.assertTrue((self.root / 'out-rollback' / 'dist' / 'index.html').is_file())

    def test_rollback_accepts_candidate_before_unallowed_later_commits(self):
        # En rollback no se exige la allowlist: el candidato solo debe ser ancestro.
        other_repo = self.root / 'repo-rollback'
        other_repo.mkdir()
        candidate, _ = make_repo(other_repo, unapproved_change=True)
        kw = self.rollback_kwargs()
        kw['repo_root'] = other_repo
        kw['evidence']['candidate_sha'] = candidate
        kw['validation_run']['head_sha'] = candidate
        kw['check_run']['head_sha'] = candidate
        kw['estilo_run']['head_sha'] = candidate
        kw['evidence_path'].write_text(json.dumps(kw['evidence']), encoding='utf-8')
        kw['evidence_asset_doc']['size'] = kw['evidence_path'].stat().st_size
        kw['evidence_asset_doc']['digest'] = 'sha256:' + sha256_bytes(kw['evidence_path'].read_bytes())
        kw['release_doc']['assets'][1]['size'] = kw['evidence_asset_doc']['size']
        kw['release_doc']['assets'][1]['digest'] = kw['evidence_asset_doc']['digest']
        summary = vp.verify_rollback_payload(**kw)
        self.assertEqual(summary['candidateSha'], candidate)

    def test_rejects_draft_release(self):
        kw = self.rollback_kwargs()
        kw['release_doc']['draft'] = True
        self.assert_rejects('draft', vp.verify_rollback_payload, kw)

    def test_rejects_prerelease(self):
        kw = self.rollback_kwargs()
        kw['release_doc']['prerelease'] = True
        self.assert_rejects('prerelease', vp.verify_rollback_payload, kw)

    def test_rejects_missing_evidence_asset(self):
        kw = self.rollback_kwargs()
        kw['release_doc']['assets'] = kw['release_doc']['assets'][:1]
        self.assert_rejects('exactly one', vp.verify_rollback_payload, kw)

    def test_rejects_release_zip_digest_mismatch(self):
        kw = self.rollback_kwargs()
        kw['zip_asset_doc']['digest'] = 'sha256:' + '0' * 64
        self.assert_rejects('ZIP asset digest mismatch', vp.verify_rollback_payload, kw)

    def test_rejects_evidence_digest_mismatch(self):
        kw = self.rollback_kwargs()
        kw['evidence_asset_doc']['digest'] = 'sha256:' + '0' * 64
        self.assert_rejects('evidence asset digest mismatch', vp.verify_rollback_payload, kw)

    def test_rejects_evidence_zip_sha_mismatch(self):
        kw = self.rollback_kwargs()
        kw['evidence']['zip_sha256'] = '0' * 64
        kw['evidence_path'].write_text(json.dumps(kw['evidence']), encoding='utf-8')
        kw['evidence_asset_doc']['size'] = kw['evidence_path'].stat().st_size
        kw['evidence_asset_doc']['digest'] = 'sha256:' + sha256_bytes(kw['evidence_path'].read_bytes())
        kw['release_doc']['assets'][1]['size'] = kw['evidence_asset_doc']['size']
        kw['release_doc']['assets'][1]['digest'] = kw['evidence_asset_doc']['digest']
        self.assert_rejects('zip sha mismatch', vp.verify_rollback_payload, kw)

    def test_rejects_evidence_missing_field(self):
        kw = self.rollback_kwargs()
        del kw['evidence']['manifest_sha256']
        kw['evidence_path'].write_text(json.dumps(kw['evidence']), encoding='utf-8')
        kw['evidence_asset_doc']['size'] = kw['evidence_path'].stat().st_size
        kw['evidence_asset_doc']['digest'] = 'sha256:' + sha256_bytes(kw['evidence_path'].read_bytes())
        kw['release_doc']['assets'][1]['size'] = kw['evidence_asset_doc']['size']
        kw['release_doc']['assets'][1]['digest'] = kw['evidence_asset_doc']['digest']
        self.assert_rejects('missing keys', vp.verify_rollback_payload, kw)

    def test_rejects_manifest_digest_mismatch_with_evidence(self):
        kw = self.rollback_kwargs()
        kw['evidence']['manifest_sha256'] = '0' * 64
        kw['evidence_path'].write_text(json.dumps(kw['evidence']), encoding='utf-8')
        kw['evidence_asset_doc']['size'] = kw['evidence_path'].stat().st_size
        kw['evidence_asset_doc']['digest'] = 'sha256:' + sha256_bytes(kw['evidence_path'].read_bytes())
        kw['release_doc']['assets'][1]['size'] = kw['evidence_asset_doc']['size']
        kw['release_doc']['assets'][1]['digest'] = kw['evidence_asset_doc']['digest']
        self.assert_rejects('manifest SHA-256 differs', vp.verify_rollback_payload, kw)

    def test_rejects_rollback_job_not_success(self):
        kw = self.rollback_kwargs()
        kw['deploy_jobs']['jobs'][2]['conclusion'] = 'failure'
        self.assert_rejects('did not succeed', vp.verify_rollback_payload, kw)

    def test_rejects_rollback_deploy_event_not_dispatch(self):
        kw = self.rollback_kwargs()
        kw['deploy_run']['event'] = 'push'
        self.assert_rejects('unexpected event', vp.verify_rollback_payload, kw)

    def test_rejects_rollback_validation_failed(self):
        kw = self.rollback_kwargs()
        kw['validation_run']['conclusion'] = 'failure'
        self.assert_rejects('not success', vp.verify_rollback_payload, kw)

    def test_rejects_rollback_non_ancestor(self):
        kw = self.rollback_kwargs()
        # Un SHA sintético no existe en el checkout.
        kw['evidence']['candidate_sha'] = SHA_A
        kw['validation_run']['head_sha'] = SHA_A
        kw['check_run']['head_sha'] = SHA_A
        kw['estilo_run']['head_sha'] = SHA_A
        kw['evidence_path'].write_text(json.dumps(kw['evidence']), encoding='utf-8')
        kw['evidence_asset_doc']['size'] = kw['evidence_path'].stat().st_size
        kw['evidence_asset_doc']['digest'] = 'sha256:' + sha256_bytes(kw['evidence_path'].read_bytes())
        kw['release_doc']['assets'][1]['size'] = kw['evidence_asset_doc']['size']
        kw['release_doc']['assets'][1]['digest'] = kw['evidence_asset_doc']['digest']
        self.assert_rejects('not present in checkout', vp.verify_rollback_payload, kw)

    def test_rejects_rollback_tampered_zip(self):
        kw = self.rollback_kwargs()
        tampered = bytearray(self.zip_path.read_bytes())
        tampered[-1] ^= 0xFF
        bad_zip = self.root / 'bad-rollback.zip'
        bad_zip.write_bytes(tampered)
        kw['zip_path'] = bad_zip
        self.assert_rejects('release ZIP SHA-256 mismatch', vp.verify_rollback_payload, kw)

    def test_evidence_validator_rejects_bad_schema(self):
        evidence = copy.deepcopy(self.evidence)
        evidence['schema'] = 2
        self.assert_rejects(
            'schema',
            vp.validate_evidence,
            {
                'evidence': evidence, 'repo': REPO,
                'release_tag': 'web-2026-12-18',
                'zip_asset_name': self.zip_asset_name,
                'zip_sha': self.zip_sha,
            },
        )


if __name__ == '__main__':
    unittest.main(verbosity=2)
