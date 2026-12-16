// Gera tecla-deploy.zip com o site compilado e o roteiro de publicação.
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
const script = await readFile(join(root, 'scripts', 'deploy.sh'), 'utf8');
await writeFile(join(staging, 'deploy.sh'), script.replaceAll('\r\n', '\n'));
// O tar do Windows e o do macOS criam zip; no Linux é preciso o comando zip.
if (process.platform === 'linux') execFileSync('zip', ['-qr', target, '.'], { cwd: staging });
else execFileSync(process.platform === 'win32' ? 'C:\\Windows\\System32\\tar.exe' : 'tar', ['-a', '-cf', target, '-C', staging, 'site', 'deploy.sh']);
await rm(staging, { recursive: true });
console.log(target);
