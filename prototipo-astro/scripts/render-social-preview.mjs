import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const source = new URL('../../docs/img/social-preview.svg', import.meta.url);
const target = new URL('../../docs/img/social-preview.png', import.meta.url);
const png = await sharp(await readFile(source)).png().toBuffer();
const meta = await sharp(png).metadata();
if (meta.width !== 1280 || meta.height !== 640) throw Error('Wrong social preview dimensions');
await writeFile(fileURLToPath(target), png);
