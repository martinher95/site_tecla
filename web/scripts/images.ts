// Gera as imagens responsivas e o manifesto com as dimensões originais.
import { mkdir, writeFile } from 'node:fs/promises';
import { parse } from 'node:path';
import sharp from 'sharp';
import { properties } from '../src/content/properties.ts';
import { widthsFor } from '../src/lib/images.ts';
import type { ImageAsset } from '../src/lib/images.ts';

const source = new URL('../../assets/img/', import.meta.url);
const output = new URL('../public/img/', import.meta.url);
const files = [...properties.map(({ image }) => `portfolio/${image.file}`), 'area_grv.svg-2.png', 'aerea-galpoes.jpg'];
const manifest: Record<string, ImageAsset> = {};

await mkdir(output, { recursive: true });

for (const file of files) {
  const { name: rawName, base } = parse(file);
  const name = rawName.replace(/[^a-z0-9]+/gi, '-');
  const image = sharp(await sharp(new URL(file, source).pathname.replace(/^\/(\w:)/, '$1')).rotate().toBuffer());
  const { width, height } = await image.metadata();
  manifest[base] = { name, width, height };
  const social = image.clone().resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80 });
  await writeFile(new URL(`${name}-og.jpg`, output), await social.toBuffer());
  for (const size of widthsFor(width)) {
    const resized = image.clone().resize({ width: size });
    await writeFile(new URL(`${name}-${size}.avif`, output), await resized.clone().avif({ quality: 50 }).toBuffer());
    await writeFile(new URL(`${name}-${size}.webp`, output), await resized.clone().webp({ quality: 74 }).toBuffer());
  }
}

const logo = sharp(new URL('tecla_web.png', source).pathname.replace(/^\/(\w:)/, '$1')).resize({ width: 400 });
await writeFile(new URL('logo.webp', output), await logo.webp({ quality: 90 }).toBuffer());
const icon = sharp(new URL('tecla_psd_min.png', source).pathname.replace(/^\/(\w:)/, '$1')).resize(180, 180);
await writeFile(new URL('../src/app/icon.png', import.meta.url), await icon.clone().png().toBuffer());
await writeFile(
  new URL('../src/app/apple-icon.png', import.meta.url),
  await icon.clone().flatten({ background: '#ffffff' }).png().toBuffer(),
);
await writeFile(new URL('../src/content/images.json', import.meta.url), `${JSON.stringify(manifest, null, 2)}\n`);
