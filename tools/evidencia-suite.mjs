import { execSync } from "child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "fs";
import { createHash } from "crypto";
import { join } from "path";
import { tmpdir } from "os";

// ========================================================================
// Lista declarada de comandos de la batería de verificación
// Cada entrada: { nombre, dir, cmd }
// dir: "." (raíz del repo) o "prototipo-astro"
// ========================================================================
const COMANDOS = [
  { nombre: "check", dir: "prototipo-astro", cmd: "npm run check" },
  { nombre: "build", dir: "prototipo-astro", cmd: "npm run build" },
  { nombre: "test:unit", dir: "prototipo-astro", cmd: "npm run test:unit" },
  { nombre: "test:media", dir: "prototipo-astro", cmd: "npm run test:media" },
  { nombre: "test:licenses", dir: "prototipo-astro", cmd: "npm run test:licenses" },
  { nombre: "test:html", dir: "prototipo-astro", cmd: "npm run test:html" },
  { nombre: "test:downloads", dir: "prototipo-astro", cmd: "npm run test:downloads" },
  { nombre: "test:browser", dir: "prototipo-astro", cmd: "npm run test:browser" },
  { nombre: "test:legacy", dir: "prototipo-astro", cmd: "npm run test:legacy" },
  { nombre: "test:a11y", dir: "prototipo-astro", cmd: "npm run test:a11y" },
  { nombre: "test:experience", dir: "prototipo-astro", cmd: "npm run test:experience" },
  { nombre: "test:library", dir: "prototipo-astro", cmd: "npm run test:library" },
  { nombre: "test:laboratory", dir: "prototipo-astro", cmd: "npm run test:laboratory" },
  { nombre: "test:academy", dir: "prototipo-astro", cmd: "npm run test:academy" },
  { nombre: "test:industrial-ai", dir: "prototipo-astro", cmd: "npm run test:industrial-ai" },
  { nombre: "test:seo", dir: "prototipo-astro", cmd: "npm run test:seo" },
  { nombre: "test:expanded", dir: "prototipo-astro", cmd: "npm run test:expanded" },
  { nombre: "lighthouse", dir: "prototipo-astro", cmd: "node scripts/lighthouse-audit.cjs" },
  { nombre: "npm-audit", dir: "prototipo-astro", cmd: "npm audit --audit-level=high" },
  { nombre: "test_validators", dir: ".", cmd: "python scripts/tests/test_validators.py" },
  { nombre: "validate-xml", dir: ".", cmd: "python scripts/validate-xml.py" },
  { nombre: "check-local-links", dir: ".", cmd: "python scripts/check-local-links.py" },
  { nombre: "check-resource-index", dir: ".", cmd: "python scripts/check-resource-index.py" },
  {
    nombre: "test-astro-frontmatter-regression",
    dir: ".",
    cmd: "python scripts/test-astro-frontmatter-regression.py",
  },
  {
    nombre: "test_release_verifier",
    dir: ".",
    cmd: "python prototipo-astro/scripts/test_release_verifier.py",
  },
  { nombre: "generate_catalog--check", dir: ".", cmd: "python scripts/generate_catalog.py --check" },
  { nombre: "generate_matrix--check", dir: ".", cmd: "python scripts/generate_matrix.py --check" },
];

const REPO_ROOT = process.cwd();
const FECHA = new Date().toISOString().slice(0, 10);
const OUT_DIR = join(REPO_ROOT, "_interno", "evidencia-cierre", FECHA);
const CHECK_WORKTREE = join(tmpdir(), `evidencia-check-${process.pid}`);

function sha256File(filePath) {
  const hash = createHash("sha256");
  hash.update(readFileSync(filePath));
  return hash.digest("hex");
}

function listDistWithSha256(distDir) {
  const entries = [];
  function walk(dir, prefix) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        walk(full, rel);
      } else {
        entries.push({ rel, sha: sha256File(full) });
      }
    }
  }
  walk(distDir, "");
  return entries.sort((a, b) => a.rel.localeCompare(b.rel));
}

function runCommand(ent) {
  if (ent.nombre === "check") {
    return runCommandCheckIsolated(ent);
  }
  const cwd = join(REPO_ROOT, ent.dir);
  let salida = "";
  let codigo = 0;
  try {
    salida = execSync(ent.cmd, { cwd, encoding: "utf8", maxBuffer: 50 * 1024 * 1024 });
  } catch (err) {
    salida = err.stdout != null ? err.stdout : "";
    if (err.stderr != null) {
      salida += (salida ? "\n" : "") + err.stderr;
    }
    codigo = err.status != null ? err.status : 1;
  }
  return { salida, codigo };
}

function runCommandCheckIsolated(ent) {
  // Aísla el árbol: clone limpio de HEAD sin dist/ ni copias ignoradas (reproduce CI).
  // Build fresco antes de check: check necesita assets generados (interfaces.json,
  // downloads-manifest.json) y un dist coherente, igual que CI (build -> check).
  execSync(`git worktree add --detach "${CHECK_WORKTREE}" HEAD`, { cwd: REPO_ROOT, encoding: "utf8" });
  const dir = join(CHECK_WORKTREE, "prototipo-astro");
  try {
    execSync("npm ci", { cwd: dir, encoding: "utf8", maxBuffer: 50 * 1024 * 1024 });
    execSync("npm run build", { cwd: dir, encoding: "utf8", maxBuffer: 50 * 1024 * 1024 });
    const salida = execSync(ent.cmd, { cwd: dir, encoding: "utf8", maxBuffer: 50 * 1024 * 1024 });
    return { salida, codigo: 0 };
  } catch (err) {
    const salida = (err.stdout != null ? err.stdout : "") + (err.stderr != null ? "\n" + err.stderr : "");
    return { salida, codigo: err.status != null ? err.status : 1 };
  } finally {
    execSync(`git worktree remove --force "${CHECK_WORKTREE}"`, { cwd: REPO_ROOT, encoding: "utf8" });
  }
}

function main() {
  const args = process.argv.slice(2);

  if (args.includes("--lista")) {
    for (const ent of COMANDOS) {
      console.log(ent.nombre);
    }
    process.exit(0);
  }

  const soloArg = args.find((a) => a.startsWith("--solo="));
  let comandoSolo = null;
  if (soloArg) {
    comandoSolo = soloArg.slice("--solo=".length);
    const encontrado = COMANDOS.find((e) => e.nombre === comandoSolo);
    if (!encontrado) {
      console.error(`Comando no encontrado: ${comandoSolo}`);
      console.error("Disponibles: " + COMANDOS.map((e) => e.nombre).join(", "));
      process.exit(2);
    }
  }

  mkdirSync(OUT_DIR, { recursive: true });

  const ejecutar = comandoSolo ? [COMANDOS.find((e) => e.nombre === comandoSolo)] : COMANDOS;
  const resultados = [];

  for (const ent of ejecutar) {
    const { salida, codigo } = runCommand(ent);
    const nombreArchivo = `${ent.nombre}.txt`;
    const rutaArchivo = join(OUT_DIR, nombreArchivo);
    const contenido = `=== Comando: ${ent.cmd} ===\nDirectorio: ${ent.dir}\nCódigo de salida: ${codigo}\n\n--- SALIDA ---\n${salida}\n--- FIN SALIDA ---\n`;
    writeFileSync(rutaArchivo, contenido, { encoding: "utf8" });
    resultados.push({ nombre: ent.nombre, cmd: ent.cmd, dir: ent.dir, codigo, archivo: nombreArchivo });
  }

  // Caso especial: build reproducible (doble build + diff SHA-256)
  if (!comandoSolo) {
    const repDir = join(REPO_ROOT, "prototipo-astro", "dist");
    const repOut = join(OUT_DIR, "reproducible-build.txt");
    let repSalida = "";
    let repCodigo = 0;
    try {
      execSync("npm run build", { cwd: join(REPO_ROOT, "prototipo-astro"), encoding: "utf8", maxBuffer: 50 * 1024 * 1024 });
      const lista1 = listDistWithSha256(repDir);
      execSync("npm run build", { cwd: join(REPO_ROOT, "prototipo-astro"), encoding: "utf8", maxBuffer: 50 * 1024 * 1024 });
      const lista2 = listDistWithSha256(repDir);
      const idéntico = JSON.stringify(lista1) === JSON.stringify(lista2);
      repSalida = `=== Build reproducible ===\nBuild 1: exit 0\nBuild 2: exit 0\nDist idéntico: ${idéntico}\n`;
      if (!idéntico) {
        repSalida += "\nDiferencias:\n";
        const s1 = new Map(lista1.map((e) => [e.rel, e.sha]));
        const s2 = new Map(lista2.map((e) => [e.rel, e.sha]));
        for (const { rel, sha } of lista1) {
          if (s2.get(rel) !== sha) {
            repSalida += `  ${rel}: build1=${sha} build2=${s2.get(rel) ?? "(ausente)"}\n`;
          }
        }
        for (const { rel } of lista2) {
          if (!s1.has(rel)) {
            repSalida += `  ${rel}: build1=(ausente) build2=${s2.get(rel)}\n`;
          }
        }
      }
      repCodigo = idéntico ? 0 : 1;
    } catch (err) {
      repSalida = err.stdout != null ? err.stdout : "";
      if (err.stderr != null) {
        repSalida += (repSalida ? "\n" : "") + err.stderr;
      }
      repCodigo = err.status != null ? err.status : 1;
    }
    writeFileSync(repOut, `=== Comando: reproducible-build ===\nDirectorio: prototipo-astro\nCódigo de salida: ${repCodigo}\n\n--- SALIDA ---\n${repSalida}\n--- FIN SALIDA ---\n`, { encoding: "utf8" });
    resultados.push({ nombre: "reproducible-build", cmd: "doble npm run build + diff SHA-256", dir: "prototipo-astro", codigo: repCodigo, archivo: "reproducible-build.txt" });
  }

  // Generar resumen markdown
  const lineas = [];
  lineas.push(`# Resumen de evidencia — ${FECHA}`);
  lineas.push("");
  lineas.push(`| Paso | Comando | Directorio | Exit code | Archivo de evidencia |`);
  lineas.push(`|------|---------|------------|-----------|---------------------|`);
  for (const r of resultados) {
    lineas.push(`| ${r.nombre} | \`${r.cmd}\` | ${r.dir} | ${r.codigo} | ${r.archivo} |`);
  }
  lineas.push("");
  const fallos = resultados.filter((r) => r.codigo !== 0);
  lineas.push(`Total: ${resultados.length} comandos | Fallos: ${fallos.length}`);
  if (fallos.length > 0) {
    lineas.push("");
    lineas.push("## Comandos con fallo:");
    for (const f of fallos) {
      lineas.push(`- ${f.nombre} (exit ${f.codigo}) → ${f.archivo}`);
    }
  }
  writeFileSync(join(OUT_DIR, "RESUMEN.md"), lineas.join("\n"), { encoding: "utf8" });

  console.log(lineas.join("\n"));
  process.exit(fallos.length > 0 ? 1 : 0);
}

main();
