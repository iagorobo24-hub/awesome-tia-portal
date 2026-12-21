#!/usr/bin/env python3
"""Verificación previa a la publicación manual en GitHub Pages.

Dos modos, ambos de solo lectura respecto a GitHub:

- `candidate`: comprueba un candidato construido por el CI a partir de un SHA de
  `main`, sus tres ejecuciones obligatorias (Validate Astro portal, Validar
  Recursos y Estilo Markdown), los dos jobs de validación web, el artefacto
  exacto, su digest, la política de cambios posteriores al candidato y el
  contenido del ZIP.
- `rollback`: comprueba un ZIP archivado en un release con su evidencia JSON y
  vuelve a validar contra la API las ejecuciones y el despliegue que originaron
  el archivo. No depende de que el artefacto temporal de Actions siga vigente.

El script no publica ni modifica nada. Si todo es válido, extrae el ZIP ya
verificado en `--output-dir` (con `dist/` y `reports/dist-sha256.txt`) y escribe
un resumen JSON. Cualquier duda o campo ausente hace fallar la verificación.
"""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import zipfile

EXPECTED_PAGES_URL = 'https://iagorobo24-hub.github.io/awesome-tia-portal/'
EXPECTED_ARTIFACT_NAME = 'web-validated-candidate-no-deploy'
VALIDATE_WORKFLOW = '.github/workflows/validate-web.yml'
CHECK_WORKFLOW = '.github/workflows/check-resources.yml'
ESTILO_WORKFLOW = '.github/workflows/estilo.yml'
PUBLISH_WORKFLOW = '.github/workflows/publish-validated-pages.yml'
REQUIRED_VALIDATION_JOBS = ('web', 'Independent runner reproducibility')
REQUIRED_DEPLOY_JOBS = ('verify', 'deploy', 'smoke')

# Solo documentación y auditoría que no forman parte del payload ni del
# publicador. El workflow de publicación, el smoke y los verificadores ya no se
# pueden cambiar después de construir el candidato.
ALLOWED_POST_CANDIDATE_CHANGES = frozenset({
    '.github/workflows/pages-preflight.yml',
    '.github/workflows/review-pages-residual.yml',
    '.github/workflows/publish-validated-pages.yml',
    'prototipo-astro/CONTINUIDAD.md',
    'prototipo-astro/WEB-FIN-12-PREPUBLICACION.md',
    'prototipo-astro/WEB-FIN-11-RIESGO-DEPENDENCIAS.md',
    'prototipo-astro/scripts/review-residual-contrast.cjs',
    'prototipo-astro/scripts/smoke-published-pages.py',
})

SHA_RE = re.compile(r'^[0-9a-f]{40}$')
ZIP_SHA_RE = re.compile(r'^[0-9a-f]{64}$')
ARCHIVE_SHA_RE = re.compile(r'^sha256:([0-9a-f]{64})$')
RUN_ID_RE = re.compile(r'^[1-9][0-9]*$')
RELEASE_TAG_RE = re.compile(r'^web-[0-9]{4}-[0-9]{2}-[0-9]{2}$')

EVIDENCE_KEYS = (
    'schema', 'kind', 'repository', 'release_tag', 'candidate_sha',
    'validation_run', 'artifact_id', 'artifact_name', 'artifact_digest',
    'artifact_size_bytes', 'check_resources_run', 'estilo_run', 'deploy_run',
    'zip_asset', 'zip_sha256', 'manifest_sha256', 'verified_files',
    'html_files', 'verified_bytes',
)


class VerificationError(RuntimeError):
    pass


def need(condition: bool, message: str) -> None:
    if not condition:
        raise VerificationError(message)


def _verifier_module():
    path = Path(__file__).with_name('verify-web-candidate.py')
    spec = importlib.util.spec_from_file_location('verify_web_candidate', path)
    module = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(module)
    return module


def _sha256_file(path: Path) -> str:
    with path.open('rb') as handle:
        return hashlib.file_digest(handle, 'sha256').hexdigest()


def _is_int(value) -> bool:
    return isinstance(value, int) and not isinstance(value, bool)


def _require_run_id(value, label: str) -> str:
    text = str(value)
    need(bool(RUN_ID_RE.fullmatch(text)), f'{label} must be a positive integer')
    return text


def validate_repo(doc: dict, expected_repo: str) -> None:
    need(isinstance(doc, dict), 'repository metadata is not an object')
    need(doc.get('full_name') == expected_repo, 'repository full_name mismatch')
    need(doc.get('default_branch') == 'main', 'repository default branch is not main')
    need(doc.get('archived') is False, 'repository is archived')
    need(doc.get('disabled') is False, 'repository is disabled')
    need(doc.get('private') is False, 'repository is not public')
    need(_is_int(doc.get('id')) and doc['id'] > 0, 'repository id missing')


def validate_pages(doc: dict) -> None:
    need(isinstance(doc, dict), 'Pages metadata is not an object')
    need(doc.get('build_type') == 'workflow', 'Pages build_type is not workflow')
    need(doc.get('https_enforced') is True, 'Pages HTTPS is not enforced')
    need(doc.get('cname') is None, 'Pages has an unexpected custom domain')
    need(doc.get('html_url') == EXPECTED_PAGES_URL, 'unexpected Pages URL')
    need(doc.get('status') == 'built', 'Pages status is not built')
    need(doc.get('public') is True, 'Pages is not public')


def _validate_repo_fields(run: dict, expected_repo: str, label: str) -> None:
    need(isinstance(run, dict), f'{label} metadata is not an object')
    need(run.get('head_repository', {}).get('full_name') == expected_repo,
         f'{label}: head repository mismatch')
    need(run.get('repository', {}).get('full_name') == expected_repo,
         f'{label}: repository mismatch')


def validate_run(
    run: dict,
    *,
    repo: str,
    label: str,
    sha: str | None = None,
    run_id: str | None = None,
    workflow_path: str | None = None,
    event: str = 'push',
    branch: str = 'main',
) -> None:
    _validate_repo_fields(run, repo, label)
    if run_id is not None:
        need(str(run.get('id')) == run_id, f'{label}: run id mismatch')
    if sha is not None:
        need(run.get('head_sha') == sha, f'{label}: head SHA mismatch')
    need(run.get('status') == 'completed', f'{label}: run is not completed')
    need(run.get('conclusion') == 'success', f'{label}: run conclusion is not success')
    need(run.get('event') == event, f'{label}: unexpected event')
    need(run.get('head_branch') == branch, f'{label}: unexpected branch')
    if workflow_path is not None:
        need(run.get('path') == workflow_path, f'{label}: unexpected workflow path')


def validate_jobs(doc: dict, *, run_id: str, required: tuple[str, ...], label: str) -> None:
    need(isinstance(doc, dict) and isinstance(doc.get('jobs'), list), f'{label}: malformed jobs response')
    jobs = doc['jobs']
    need(jobs, f'{label}: no jobs returned')
    need(all(str(job.get('run_id')) == run_id for job in jobs), f'{label}: job run_id mismatch')
    names = {job.get('name') for job in jobs}
    missing = [name for name in required if name not in names]
    need(not missing, f'{label}: missing required jobs: {missing}')
    for job in jobs:
        need(job.get('status') == 'completed' and job.get('conclusion') == 'success',
             f'{label}: job {job.get("name")!r} did not succeed')


def find_unique_push_run(
    doc: dict,
    *,
    repo: str,
    sha: str,
    workflow_path: str,
    label: str,
) -> dict:
    need(isinstance(doc, dict) and isinstance(doc.get('workflow_runs'), list),
         f'{label}: malformed workflow runs response')
    runs = doc['workflow_runs']
    total = doc.get('total_count')
    need(_is_int(total) and total == len(runs), f'{label}: incomplete workflow runs page')
    matches = [
        run for run in runs
        if run.get('head_sha') == sha
        and run.get('event') == 'push'
        and run.get('head_branch') == 'main'
        and run.get('path') == workflow_path
        and run.get('head_repository', {}).get('full_name') == repo
        and run.get('repository', {}).get('full_name') == repo
    ]
    need(len(matches) == 1,
         f'{label}: expected exactly one push run on main for {sha}, found {len(matches)}')
    run = matches[0]
    validate_run(run, repo=repo, label=label, sha=sha, workflow_path=workflow_path)
    return run


def validate_artifact(
    doc: dict,
    *,
    repo: str,
    repo_id: int,
    sha: str,
    run_id: str,
    artifact_id: str,
    zip_sha: str,
    zip_path: Path,
) -> None:
    need(isinstance(doc, dict), 'artifact metadata is not an object')
    need(str(doc.get('id')) == artifact_id, 'artifact id mismatch')
    need(doc.get('name') == EXPECTED_ARTIFACT_NAME, 'unexpected artifact name')
    need(doc.get('expired') is False, 'artifact is expired')
    need(doc.get('digest') == f'sha256:{zip_sha}', 'artifact digest mismatch')
    need(_is_int(doc.get('size_in_bytes')) and doc['size_in_bytes'] > 0,
         'artifact size missing')
    workflow_run = doc.get('workflow_run') or {}
    need(str(workflow_run.get('id')) == run_id, 'artifact workflow_run.id mismatch')
    need(str(workflow_run.get('repository_id')) == str(repo_id),
         'artifact repository id mismatch')
    need(workflow_run.get('head_sha') == sha, 'artifact workflow_run head SHA mismatch')
    need(workflow_run.get('head_branch') == 'main', 'artifact workflow_run branch mismatch')
    need(zip_path.is_file(), 'artifact ZIP was not downloaded')
    need(zip_path.stat().st_size == doc['size_in_bytes'], 'artifact ZIP size mismatch')


def _git(repo_root: Path, *args: str) -> subprocess.CompletedProcess:
    return subprocess.run(
        ['git', '-C', str(repo_root), '-c', 'core.quotepath=false', *args],
        capture_output=True, text=True, encoding='utf-8',
    )


def verify_git_ancestry(repo_root: Path, sha: str, *, enforce_allowlist: bool) -> None:
    need(repo_root.is_dir(), f'repository root does not exist: {repo_root}')
    verify = _git(repo_root, 'cat-file', '-e', f'{sha}^{{commit}}')
    need(verify.returncode == 0, f'candidate commit not present in checkout: {sha}')
    ancestor = _git(repo_root, 'merge-base', '--is-ancestor', sha, 'HEAD')
    need(ancestor.returncode == 0, f'candidate {sha} is not an ancestor of HEAD')
    if enforce_allowlist:
        diff = _git(repo_root, 'diff', '--name-only', sha, 'HEAD')
        need(diff.returncode == 0, 'could not list changes since candidate')
        changed = {line for line in diff.stdout.splitlines() if line}
        unapproved = sorted(changed - ALLOWED_POST_CANDIDATE_CHANGES)
        need(not unapproved, f'unapproved build input change: {unapproved}')


def verify_and_extract(zip_path: Path, zip_sha: str, output_dir: Path) -> tuple[dict, Path]:
    verifier = _verifier_module()
    try:
        report = verifier.verify(zip_path, zip_sha)
    except Exception as exc:  # ValueError, BadZipFile, OSError
        raise VerificationError(str(exc)) from exc
    out = output_dir
    need(not out.exists(), f'output directory already exists: {out}')
    out.mkdir(parents=True, exist_ok=False)
    with zipfile.ZipFile(zip_path) as archive:
        archive.extractall(out)
    manifest = out / 'reports' / 'dist-sha256.txt'
    need(manifest.is_file(), 'verified manifest was not extracted')
    return report, manifest


def validate_evidence(
    evidence: dict,
    *,
    repo: str,
    release_tag: str,
    zip_asset_name: str,
    zip_sha: str,
) -> dict:
    need(isinstance(evidence, dict), 'release evidence is not an object')
    missing = [key for key in EVIDENCE_KEYS if key not in evidence]
    need(not missing, f'release evidence missing keys: {missing}')
    need(evidence['schema'] == 1 and _is_int(evidence['schema']), 'unsupported evidence schema')
    need(evidence['kind'] == 'archived-public-candidate', 'unexpected evidence kind')
    need(evidence['repository'] == repo, 'evidence repository mismatch')
    need(evidence['release_tag'] == release_tag, 'evidence release tag mismatch')
    need(isinstance(evidence['candidate_sha'], str) and bool(SHA_RE.fullmatch(evidence['candidate_sha'])),
         'evidence candidate_sha is not a full lowercase SHA')
    for key in ('validation_run', 'artifact_id', 'artifact_size_bytes',
                'check_resources_run', 'estilo_run', 'deploy_run',
                'verified_files', 'html_files', 'verified_bytes'):
        need(_is_int(evidence[key]) and evidence[key] > 0, f'evidence {key} must be a positive integer')
    need(evidence['artifact_name'] == EXPECTED_ARTIFACT_NAME, 'evidence artifact_name mismatch')
    need(evidence['artifact_digest'] == f'sha256:{zip_sha}', 'evidence artifact digest mismatch')
    need(evidence['zip_asset'] == zip_asset_name, 'evidence zip asset mismatch')
    need(evidence['zip_sha256'] == zip_sha, 'evidence zip sha mismatch')
    need(isinstance(evidence['manifest_sha256'], str)
         and bool(ZIP_SHA_RE.fullmatch(evidence['manifest_sha256'])),
         'evidence manifest_sha256 is not a lowercase SHA-256')
    return evidence


def _validate_asset_basic(asset: dict, name: str) -> None:
    need(isinstance(asset, dict), f'release asset {name} metadata is not an object')
    need(asset.get('name') == name, f'release asset name mismatch: {name}')
    need(asset.get('state') == 'uploaded', f'release asset is not uploaded: {name}')
    need(_is_int(asset.get('size')) and asset['size'] > 0, f'release asset size missing: {name}')
    digest = asset.get('digest')
    need(isinstance(digest, str) and bool(ARCHIVE_SHA_RE.fullmatch(digest)),
         f'release asset digest missing or malformed: {name}')


def verify_candidate_payload(
    *,
    repo_doc: dict,
    pages_doc: dict,
    validation_run: dict,
    validation_jobs: dict,
    check_runs_doc: dict,
    estilo_runs_doc: dict,
    artifact_doc: dict,
    zip_path: Path,
    repo: str,
    sha: str,
    run_id: str,
    artifact_id: str,
    zip_sha: str,
    repo_root: Path,
    output_dir: Path,
) -> dict:
    need(bool(SHA_RE.fullmatch(sha)), 'candidate SHA must be 40 lowercase hex digits')
    run_id = _require_run_id(run_id, 'validation run')
    artifact_id = _require_run_id(artifact_id, 'artifact id')
    need(bool(ZIP_SHA_RE.fullmatch(zip_sha)), 'ZIP SHA-256 must be 64 lowercase hex digits')
    validate_repo(repo_doc, repo)
    validate_pages(pages_doc)
    validate_run(
        validation_run, repo=repo, label='Validate Astro portal',
        sha=sha, run_id=run_id, workflow_path=VALIDATE_WORKFLOW,
    )
    validate_jobs(
        validation_jobs, run_id=run_id,
        required=REQUIRED_VALIDATION_JOBS, label='Validate Astro portal',
    )
    check_run = find_unique_push_run(
        check_runs_doc, repo=repo, sha=sha,
        workflow_path=CHECK_WORKFLOW, label='Validar Recursos',
    )
    estilo_run = find_unique_push_run(
        estilo_runs_doc, repo=repo, sha=sha,
        workflow_path=ESTILO_WORKFLOW, label='Estilo Markdown',
    )
    validate_artifact(
        artifact_doc, repo=repo, repo_id=repo_doc['id'], sha=sha,
        run_id=run_id, artifact_id=artifact_id, zip_sha=zip_sha, zip_path=zip_path,
    )
    verify_git_ancestry(repo_root, sha, enforce_allowlist=True)
    report, manifest = verify_and_extract(zip_path, zip_sha, output_dir)
    need(manifest.relative_to(output_dir).as_posix() == 'reports/dist-sha256.txt',
         'unexpected manifest path')
    return {
        'mode': 'candidate',
        'repository': repo,
        'candidateSha': sha,
        'validationRun': int(run_id),
        'artifactId': int(artifact_id),
        'artifactName': artifact_doc['name'],
        'artifactSizeBytes': artifact_doc['size_in_bytes'],
        'checkResourcesRun': int(check_run['id']),
        'estiloRun': int(estilo_run['id']),
        'zipSha256': report['zipSha256'],
        'verifiedFiles': report['verifiedFiles'],
        'htmlFiles': report['htmlFiles'],
        'verifiedBytes': report['bytes'],
        'manifestSha256': _sha256_file(manifest),
    }


def verify_rollback_payload(
    *,
    repo_doc: dict,
    pages_doc: dict,
    release_doc: dict,
    zip_asset_doc: dict,
    evidence_asset_doc: dict,
    zip_path: Path,
    evidence_path: Path,
    evidence: dict,
    validation_run: dict,
    validation_jobs: dict,
    check_run: dict,
    estilo_run: dict,
    deploy_run: dict,
    deploy_jobs: dict,
    repo: str,
    release_tag: str,
    zip_sha: str,
    repo_root: Path,
    output_dir: Path,
) -> dict:
    need(bool(RELEASE_TAG_RE.fullmatch(release_tag)), 'release tag must match web-YYYY-MM-DD')
    need(bool(ZIP_SHA_RE.fullmatch(zip_sha)), 'ZIP SHA-256 must be 64 lowercase hex digits')
    digest_evidence = evidence_asset_doc.get('digest')
    need(isinstance(digest_evidence, str)
         and bool(ARCHIVE_SHA_RE.fullmatch(digest_evidence)),
         'release evidence asset digest missing or malformed')
    evidence_sha256 = digest_evidence.removeprefix('sha256:')
    validate_repo(repo_doc, repo)
    validate_pages(pages_doc)
    suffix = release_tag[len('web-'):]
    zip_name = f'awesome-tia-portal-web-{suffix}.zip'
    evidence_name = f'publication-evidence-web-{suffix}.json'
    need(isinstance(release_doc, dict), 'release metadata is not an object')
    need(release_doc.get('tag_name') == release_tag, 'release tag mismatch')
    need(release_doc.get('draft') is False, 'release is a draft')
    need(release_doc.get('prerelease') is False, 'release is a prerelease')
    assets = release_doc.get('assets')
    need(isinstance(assets, list), 'release assets list missing')
    zip_assets = [asset for asset in assets if asset.get('name') == zip_name]
    evidence_assets = [asset for asset in assets if asset.get('name') == evidence_name]
    need(len(zip_assets) == 1, f'release must contain exactly one {zip_name}')
    need(len(evidence_assets) == 1, f'release must contain exactly one {evidence_name}')
    need(zip_asset_doc.get('id') == zip_assets[0].get('id'), 'release ZIP asset id mismatch')
    need(evidence_asset_doc.get('id') == evidence_assets[0].get('id'),
         'release evidence asset id mismatch')
    _validate_asset_basic(zip_asset_doc, zip_name)
    _validate_asset_basic(evidence_asset_doc, evidence_name)
    need(zip_asset_doc.get('digest') == f'sha256:{zip_sha}', 'release ZIP asset digest mismatch')
    need(evidence_path.is_file(), 'release evidence was not downloaded')
    need(evidence_path.stat().st_size == evidence_asset_doc['size'],
         'release evidence asset size mismatch')
    need(_sha256_file(evidence_path) == evidence_sha256,
         'release evidence asset digest mismatch')
    try:
        parsed = json.loads(evidence_path.read_text(encoding='utf-8'))
    except (OSError, json.JSONDecodeError) as exc:
        raise VerificationError(f'invalid release evidence JSON: {exc}') from exc
    need(parsed == evidence, 'release evidence content differs from loaded object')
    validate_evidence(parsed, repo=repo, release_tag=release_tag,
                      zip_asset_name=zip_name, zip_sha=zip_sha)
    evidence = parsed

    candidate_sha = evidence['candidate_sha']
    validate_run(
        validation_run, repo=repo, label='Validate Astro portal',
        sha=candidate_sha, run_id=str(evidence['validation_run']),
        workflow_path=VALIDATE_WORKFLOW,
    )
    validate_jobs(
        validation_jobs, run_id=str(evidence['validation_run']),
        required=REQUIRED_VALIDATION_JOBS, label='Validate Astro portal',
    )
    validate_run(
        check_run, repo=repo, label='Validar Recursos',
        sha=candidate_sha, run_id=str(evidence['check_resources_run']),
        workflow_path=CHECK_WORKFLOW,
    )
    validate_run(
        estilo_run, repo=repo, label='Estilo Markdown',
        sha=candidate_sha, run_id=str(evidence['estilo_run']),
        workflow_path=ESTILO_WORKFLOW,
    )
    validate_run(
        deploy_run, repo=repo, label='Publicación original',
        run_id=str(evidence['deploy_run']), workflow_path=PUBLISH_WORKFLOW,
        event='workflow_dispatch',
    )
    validate_jobs(
        deploy_jobs, run_id=str(evidence['deploy_run']),
        required=REQUIRED_DEPLOY_JOBS, label='Publicación original',
    )
    verify_git_ancestry(repo_root, candidate_sha, enforce_allowlist=False)

    need(zip_path.is_file(), 'release ZIP was not downloaded')
    need(zip_path.stat().st_size == zip_asset_doc['size'], 'release ZIP asset size mismatch')
    need(_sha256_file(zip_path) == zip_sha, 'release ZIP SHA-256 mismatch')
    report, manifest = verify_and_extract(zip_path, zip_sha, output_dir)
    manifest_sha = _sha256_file(manifest)
    need(manifest_sha == evidence['manifest_sha256'], 'manifest SHA-256 differs from release evidence')
    need(report['verifiedFiles'] == evidence['verified_files'], 'verified file count differs from evidence')
    need(report['htmlFiles'] == evidence['html_files'], 'HTML file count differs from evidence')
    need(report['bytes'] == evidence['verified_bytes'], 'verified byte count differs from evidence')
    return {
        'mode': 'rollback',
        'repository': repo,
        'releaseTag': release_tag,
        'candidateSha': candidate_sha,
        'validationRun': evidence['validation_run'],
        'checkResourcesRun': evidence['check_resources_run'],
        'estiloRun': evidence['estilo_run'],
        'deployRun': evidence['deploy_run'],
        'zipSha256': zip_sha,
        'verifiedFiles': report['verifiedFiles'],
        'htmlFiles': report['htmlFiles'],
        'verifiedBytes': report['bytes'],
        'manifestSha256': manifest_sha,
    }


class GitHubCLI:
    """Acceso mínimo a GitHub mediante `gh` (solo lectura)."""

    def __init__(self) -> None:
        self.env = os.environ.copy()

    def json(self, endpoint: str) -> dict:
        result = subprocess.run(
            ['gh', 'api', endpoint], capture_output=True, text=True,
            encoding='utf-8', env=self.env,
        )
        if result.returncode != 0:
            raise VerificationError(f'gh api {endpoint} failed: {result.stderr.strip()}')
        try:
            return json.loads(result.stdout)
        except json.JSONDecodeError as exc:
            raise VerificationError(f'gh api {endpoint} returned invalid JSON: {exc}') from exc

    def download_artifact(self, repo: str, artifact_id: str, dest: Path) -> None:
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open('wb') as handle:
            result = subprocess.run(
                ['gh', 'api', f'repos/{repo}/actions/artifacts/{artifact_id}/zip'],
                stdout=handle, stderr=subprocess.PIPE, env=self.env,
            )
        if result.returncode != 0:
            raise VerificationError(
                f'artifact download failed: {result.stderr.decode("utf-8", "replace").strip()}'
            )

    def download_release_asset(self, repo: str, tag: str, asset_name: str, dest_dir: Path) -> Path:
        dest_dir.mkdir(parents=True, exist_ok=True)
        result = subprocess.run(
            ['gh', 'release', 'download', tag, '--repo', repo,
             '--pattern', asset_name, '--dir', str(dest_dir), '--clobber'],
            capture_output=True, text=True, encoding='utf-8', env=self.env,
        )
        if result.returncode != 0:
            raise VerificationError(
                f'release asset download failed for {asset_name}: {result.stderr.strip()}'
            )
        dest = dest_dir / asset_name
        if not dest.is_file():
            raise VerificationError(f'release asset was not downloaded: {asset_name}')
        return dest


def run_candidate(args, gh, temp_dir: Path) -> dict:
    repo = args.repo
    sha = args.candidate_sha
    run_id = _require_run_id(args.validation_run, 'validation run')
    artifact_id = _require_run_id(args.artifact_id, 'artifact id')
    need(bool(SHA_RE.fullmatch(sha)), 'candidate SHA must be 40 lowercase hex digits')
    need(bool(ZIP_SHA_RE.fullmatch(args.zip_sha256)), 'ZIP SHA-256 must be 64 lowercase hex digits')
    zip_path = temp_dir / 'candidate.zip'
    gh.download_artifact(repo, artifact_id, zip_path)
    return verify_candidate_payload(
        repo_doc=gh.json(f'repos/{repo}'),
        pages_doc=gh.json(f'repos/{repo}/pages'),
        validation_run=gh.json(f'repos/{repo}/actions/runs/{run_id}'),
        validation_jobs=gh.json(f'repos/{repo}/actions/runs/{run_id}/jobs?per_page=100'),
        check_runs_doc=gh.json(
            f'repos/{repo}/actions/workflows/check-resources.yml/runs'
            f'?head_sha={sha}&branch=main&event=push&per_page=100'
        ),
        estilo_runs_doc=gh.json(
            f'repos/{repo}/actions/workflows/estilo.yml/runs'
            f'?head_sha={sha}&branch=main&event=push&per_page=100'
        ),
        artifact_doc=gh.json(f'repos/{repo}/actions/artifacts/{artifact_id}'),
        zip_path=zip_path,
        repo=repo,
        sha=sha,
        run_id=run_id,
        artifact_id=artifact_id,
        zip_sha=args.zip_sha256,
        repo_root=Path(args.repo_root).resolve(),
        output_dir=Path(args.output_dir).resolve(),
    )


def run_rollback(args, gh, temp_dir: Path) -> dict:
    repo = args.repo
    tag = args.release_tag
    zip_sha = args.zip_sha256
    need(bool(RELEASE_TAG_RE.fullmatch(tag)), 'release tag must match web-YYYY-MM-DD')
    need(bool(ZIP_SHA_RE.fullmatch(zip_sha)), 'ZIP SHA-256 must be 64 lowercase hex digits')
    suffix = tag[len('web-'):]
    zip_name = f'awesome-tia-portal-web-{suffix}.zip'
    evidence_name = f'publication-evidence-web-{suffix}.json'

    repo_doc = gh.json(f'repos/{repo}')
    pages_doc = gh.json(f'repos/{repo}/pages')
    release_doc = gh.json(f'repos/{repo}/releases/tags/{tag}')
    # Descarga y valida la evidencia antes de usar sus IDs para consultar la API.
    evidence_path = gh.download_release_asset(repo, tag, evidence_name, temp_dir / 'release')
    evidence = json.loads(evidence_path.read_text(encoding='utf-8'))
    validate_evidence(evidence, repo=repo, release_tag=tag,
                      zip_asset_name=zip_name, zip_sha=zip_sha)
    zip_path = gh.download_release_asset(repo, tag, zip_name, temp_dir / 'release')
    assets = {asset.get('name'): asset for asset in release_doc.get('assets', [])}
    need(evidence_name in assets, f'release asset missing from metadata: {evidence_name}')
    need(zip_name in assets, f'release asset missing from metadata: {zip_name}')
    return verify_rollback_payload(
        repo_doc=repo_doc,
        pages_doc=pages_doc,
        release_doc=release_doc,
        zip_asset_doc=assets[zip_name],
        evidence_asset_doc=assets[evidence_name],
        zip_path=zip_path,
        evidence_path=evidence_path,
        evidence=evidence,
        validation_run=gh.json(f'repos/{repo}/actions/runs/{evidence["validation_run"]}'),
        validation_jobs=gh.json(
            f'repos/{repo}/actions/runs/{evidence["validation_run"]}/jobs?per_page=100'
        ),
        check_run=gh.json(f'repos/{repo}/actions/runs/{evidence["check_resources_run"]}'),
        estilo_run=gh.json(f'repos/{repo}/actions/runs/{evidence["estilo_run"]}'),
        deploy_run=gh.json(f'repos/{repo}/actions/runs/{evidence["deploy_run"]}'),
        deploy_jobs=gh.json(
            f'repos/{repo}/actions/runs/{evidence["deploy_run"]}/jobs?per_page=100'
        ),
        repo=repo,
        release_tag=tag,
        zip_sha=zip_sha,
        repo_root=Path(args.repo_root).resolve(),
        output_dir=Path(args.output_dir).resolve(),
    )


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--mode', choices=('candidate', 'rollback'), required=True)
    parser.add_argument('--repo', default='iagorobo24-hub/awesome-tia-portal')
    parser.add_argument('--candidate-sha', default='')
    parser.add_argument('--validation-run', default='')
    parser.add_argument('--artifact-id', default='')
    parser.add_argument('--zip-sha256', required=True)
    parser.add_argument('--release-tag', default='')
    parser.add_argument('--repo-root', default='.')
    parser.add_argument('--output-dir', required=True)
    parser.add_argument('--summary-out', default='')
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        gh = GitHubCLI()
        with tempfile.TemporaryDirectory(prefix='verify-publication-') as temp:
            if args.mode == 'candidate':
                summary = run_candidate(args, gh, Path(temp))
            else:
                summary = run_rollback(args, gh, Path(temp))
        if args.summary_out:
            summary_path = Path(args.summary_out)
            summary_path.parent.mkdir(parents=True, exist_ok=True)
            summary_path.write_text(json.dumps(summary, indent=2) + '\n', encoding='utf-8')
        print(json.dumps(summary, indent=2))
        return 0
    except VerificationError as exc:
        print(f'FAIL: {exc}', file=sys.stderr)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
