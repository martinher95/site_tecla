// No Windows, o Next.js exporta os arquivos de pré-carregamento em subpastas
// (__next.a/b.txt), mas o navegador pede __next.a.b.txt. Em Linux não faz nada.
import { readdir, rename, rm } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const output = join(import.meta.dirname, '..', process.env.BUILD_DIR ?? 'out');
const folders = (await readdir(output, { recursive: true, withFileTypes: true })).filter(
  (entry) => entry.isDirectory() && entry.name.startsWith('__next.'),
);

for (const folder of folders) {
  const path = join(folder.parentPath, folder.name);
  const files = (await readdir(path, { recursive: true, withFileTypes: true })).filter((entry) => entry.isFile());
  for (const file of files) {
    const source = join(file.parentPath, file.name);
    const flatName = relative(folder.parentPath, source).split(sep).join('.');
    await rename(source, join(folder.parentPath, flatName));
  }
  await rm(path, { recursive: true });
}
