// Gera tecla-deploy.zip com o site compilado e os roteiros de publicação.
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const staging = join(root, '.deploy');
const target = join(root, 'tecla-deploy.zip');

await rm(staging, { recursive: true, force: true });
await rm(target, { force: true });
await mkdir(staging);
await cp(join(root, 'out'), join(staging, 'site'), { recursive: true });
// O CloudShell exige quebras de linha do Linux.
const scripts = ['deploy.sh', 'https.sh', 'cloudfront-redirects.js'];
for (const name of scripts) {
  const script = await readFile(join(root, 'scripts', name), 'utf8');
  await writeFile(join(staging, name), script.replaceAll('\r\n', '\n'));
}
// O tar do Windows e o do macOS criam zip; no Linux é preciso o comando zip.
if (process.platform === 'linux') execFileSync('zip', ['-qr', target, '.'], { cwd: staging });
else execFileSync(process.platform === 'win32' ? 'C:\\Windows\\System32\\tar.exe' : 'tar', ['-a', '-cf', target, '-C', staging, 'site', ...scripts]);
await rm(staging, { recursive: true });
console.log(target);
