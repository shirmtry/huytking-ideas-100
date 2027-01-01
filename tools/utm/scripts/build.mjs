import { cp, mkdir, rm } from 'node:fs/promises';
import { dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destination = resolve(root, 'dist');
if (relative(root, destination) !== 'dist' || !destination.startsWith(root + sep)) throw new Error('Unsafe build destination');
await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
for (const file of ['index.html', 'styles.css', 'icon.svg', 'src']) await cp(resolve(root, file), resolve(destination, file), { recursive: true });
console.log('Built static site in dist/');
