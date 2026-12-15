import { readFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export const gitBlobHash = bytes => createHash('sha1')
  .update(Buffer.from('blob ' + bytes.length + '\0')).update(bytes).digest('hex');

export async function cropCapture(bytes, expected) {
  if (gitBlobHash(bytes) !== expected) throw Error('Capture changed; visual re-review required');
  const info = await sharp(bytes).metadata();
  if (info.format !== 'jpeg' || info.width !== 1920 || info.height !== 1040)
    throw Error('Unexpected capture format or dimensions');
  return sharp(bytes).extract({left: 0, top: 24, width: 1920, height: 1016})
    .jpeg({quality: 95, chromaSubsampling: '4:4:4'}).toBuffer();
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [, , source, destination, expected] = process.argv;
  const result = await cropCapture(await readFile(source), expected);
  await mkdir(dirname(destination), {recursive: true});
  await (await import('node:fs/promises')).writeFile(destination, result);
  console.log('Capture: title bar removed; metadata not retained.');
}
