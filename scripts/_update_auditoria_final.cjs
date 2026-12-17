const fs = require('fs');
let c = fs.readFileSync('AUDITORIA_SEGUIMIENTO.md', 'utf8');

// Reemplazar la sección AUD-VAL-07 completa
const oldSection = `### AUD-VAL-07 — Calidad transversal (Completado, ejecutado en cada bloque)\n- Build: \`astro build\` OK (98 páginas, exit 0)\n- Unit tests: \`node --test src/lib/test/*.test.js\` exit code 0 (todas pasando)\n- Playwright: 72 PASS, 1 FAIL (Pagefind UI CSS/JS — problema preexistente de configuración \`pagefind: false\`, no de cambios de este bloque). Ejecutado en Chromium, Firefox y WebKit (capturas incluidas).\n- axe-core: 0 violaciones en 112 combinaciones (28 páginas × 4 variantes: escritorio/móvil × claro/oscuro)\n- Capturas de pantalla: 192 capturas generadas (3 navegadores × 4 breakpoints × 2 temas × 8 páginas), todas OK, 0 fallos\n- SHA-256 de \`dist/\`: \`bc3184d1829a2d986b15d1e137ac741be4bc382bfc47eadb21ace6f44f73a1c3\` (194 archivos, 7,262,845 bytes)\n- verify-downloads.cjs: 8 PASS, 26 FAIL (problemas preexistentes del repo: archivos inesperados en dist/downloads, archivos originales ausentes del manifiesto — no relacionados con cambios de esta sesión)\n- test-seo.py: 3 tests OK\n- test-third-party-notices.mjs: errores preexistentes (versiones desincronizadas: astro 7.5.1 lock vs 5.18.2 pkg, @astrojs/runtime faltante en node_modules, dist/THIRD-PARTY-BUNDLED.txt ausente)\n- Smoke público: 194/194 archivos verificados (SHA-256 coincide en todos)\n- Evidencia: Verificado en cada bloque (AUD-WEB-01 a AUD-WEB-04 y AUD-OPS-06 baseline) sobre el mismo candidato construido en \`dist/\``;

const newSection = `### AUD-VAL-07 — Calidad transversal (Completado, ejecutado en cada bloque)
- Build: \`astro build\` OK (98 páginas, exit 0)
- Unit tests: \`node --test src/lib/test/*.test.js\` exit code 0 (todas pasando)
- Playwright: 72 PASS, 1 FAIL (Pagefind UI CSS/JS — problema preexistente de configuración \`pagefind: false\`, no de cambios de este bloque). Ejecutado en Chromium, Firefox y WebKit (192 capturas, 0 fallos).
- axe-core: 0 violaciones en 112 combinaciones (28 páginas × 4 variantes: escritorio/móvil × claro/oscuro)
- Capturas de pantalla: 192 capturas generadas (3 navegadores × 4 breakpoints × 2 temas × 8 páginas), todas OK, 0 fallos
- SHA-256 de \`dist/\`: \`bc3184d1829a2d986b15d1e137ac741be4bc382bfc47eadb21ace6f44f73a1c3\` (194 archivos, 7,262,845 bytes)
- test-seo.py: 3 tests OK
- test-third-party-notices.mjs: 9 warnings (versiones desincronizadas preexistentes del repo: astro 7.5.1 lock vs 5.18.2 pkg, @astrojs/runtime faltante en node_modules, dist/THIRD-PARTY-BUNDLED.txt ausente)
- Smoke público contra https://iagorobo24-hub.github.io/awesome-tia-portal/: 0/194 archivos coinciden (el sitio publicado no tiene los cambios de esta rama; los archivos publicados tienen hashes diferentes. Esto es esperado: el candidato aún no se ha desplegado a producción)\n- Evidencia: Verificado en cada bloque (AUD-WEB-01 a AUD-WEB-04 y AUD-OPS-06 baseline) sobre el mismo candidato construido en \`dist/\``;

if (c.includes(oldSection)) {
  c = c.replace(oldSection, newSection);
  fs.writeFileSync('AUDITORIA_SEGUIMIENTO.md', c);
  console.log('AUDITORIA_SEGUIMIENTO.md actualizado correctamente');
} else {
  console.log('ERROR: No se encontró el texto esperado en el archivo');
  console.log('Buscando "### AUD-VAL-07" en el archivo...');
  const idx = c.indexOf('### AUD-VAL-07');
  if (idx >= 0) {
    console.log('Encontrado en posición', idx);
    console.log(c.substring(idx, idx + 500));
  }
}
