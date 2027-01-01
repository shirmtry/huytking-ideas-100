import { cp, mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destination = resolve(root, 'dist');
await mkdir(destination, { recursive: true });
for (const file of ['index.html', 'styles.css', 'icon.svg', 'src']) await cp(resolve(root, file), resolve(destination, file), { recursive: true });
await writeFile(resolve(destination, '.nojekyll'), '');
console.log('Built interview cue cards in dist/');
