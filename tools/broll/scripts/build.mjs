import { cp, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
await mkdir(resolve(root, 'dist'), { recursive: true });
for (const file of ['index.html', 'styles.css', 'icon.svg', 'src']) await cp(resolve(root, file), resolve(root, 'dist', file), { recursive: true });
console.log('Built B-roll checklist in dist/');
