// Servidor local que imita o site estático do S3: index.html por pasta e
// 404.html com status 404. Uso: node scripts/serve.ts [pasta] [porta]
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

const [folder = 'out', port = '3000'] = process.argv.slice(2);
const root = resolve(import.meta.dirname, '..', folder);
const types: Record<string, string> = {
  '.avif': 'image/avif',
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
};

async function resolveFile(pathname: string): Promise<string | null> {
  const path = resolve(root, `.${pathname.endsWith('/') ? `${pathname}index.html` : pathname}`);
  if (!path.startsWith(root + sep)) return null;
  const info = await stat(path).catch(() => null);
  return info?.isFile() ? path : null;
}

createServer(async (request, response) => {
  let file: string | null = null;
  try {
    file = await resolveFile(decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname));
  } catch {
    // Endereço malformado: responde 404.
  }
  const path = file ?? join(root, '404.html');
  response.writeHead(file ? 200 : 404, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream' });
  createReadStream(path).pipe(response);
}).listen(Number(port), '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
