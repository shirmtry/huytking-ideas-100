import { cp, mkdir } from 'node:fs/promises';
for (const path of ['dist', 'dist/src']) await mkdir(path, { recursive: true });
for (const path of ['index.html', 'styles.css', 'src']) await cp(path, 'dist/' + path, { recursive: true });
console.log('Built Teleprompter Desk');
