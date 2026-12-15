import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, basename } from 'node:path';
import sharp from 'sharp';
import { cropCapture, gitBlobHash } from './crop-public-capture.mjs';

const proto = process.cwd();
const inputs = {
  "bloques-de-funcion/fb-alarm-latch/assets/tia-v20-fb-alarm-latch-2026-09-24.jpg": "e6fa08c72306a2e1a71ee64f528acfd9328f073d",
  "bloques-de-funcion/fb-alarm-latch/assets/tia-v20-ob1-sin-llamada-2026-09-24.jpg": "9785046815d8e68d5bb6950cca5b2422f7753889"
};
const originalHashes = new Set(Object.values(inputs));
for (const [source, expected] of Object.entries(inputs)) {
  const original = await readFile(join(proto, '..', source));
  assert.equal(gitBlobHash(original), expected, source);
  const cropped = await cropCapture(original, expected);
  const meta = await sharp(cropped).metadata();
  assert.equal(meta.width, 1920);
  assert.equal(meta.height, 1016);
  assert.ok(!meta.exif && !meta.xmp && !meta.iptc, 'Metadata must not survive');
  await assert.rejects(() => cropCapture(original, 'changed'));
  const generated = join(proto, 'src/assets/generated-images', basename(source));
  try {
    assert.deepEqual(await readFile(generated), cropped, 'Generated capture must match reviewed crop');
  } catch (error) {
    // The OB1 image is not part of the current generated resource fichas.
    if (!(error.code === 'ENOENT' && source.includes('ob1-sin-llamada'))) throw error;
  }
}
let derived = 0;
async function walk(dir) {
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    const path = join(dir, entry.name);
    assert.ok(!entry.isSymbolicLink(), 'Static output must not contain symlinks');
    if (entry.isDirectory()) await walk(path);
    else if (entry.isFile() && /\.(jpe?g|png|webp|avif)$/i.test(entry.name)) {
      const bytes = await readFile(path);
      assert.ok(!originalHashes.has(gitBlobHash(bytes)), 'Original private image in dist');
      if (entry.name.includes('tia-v20-fb-alarm-latch-2026-09-24')) {
        const info = await sharp(bytes).metadata();
        assert.ok(Math.abs(info.width / info.height - 1920 / 1016) < 0.02, 'Published image must retain cropped ratio');
        assert.ok(!info.exif && !info.xmp && !info.iptc, 'Published image metadata');
        derived++;
      }
    }
  }
}
await walk(join(proto, 'dist'));
assert.ok(derived > 0, 'No published redacted editor screenshot found');
console.log('Public capture provenance: 2 originals verified, ' + derived + ' sanitized output assets; originals not distributed.');
