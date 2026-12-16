import manifest from '@/content/images.json';
import { widthsFor, type ImageAsset } from '@/lib/images';

interface PictureProps {
  file: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}

export function Picture({ file, alt, sizes, className, priority = false }: PictureProps) {
  const image = (manifest as Record<string, ImageAsset>)[file];
  if (!image) throw new Error(`Imagem sem versão otimizada: ${file}. Execute "npm run images".`);

  const widths = widthsFor(image.width);
  const srcSet = (format: string) => widths.map((w) => `/img/${image.name}-${w}.${format} ${w}w`).join(', ');

  return (
    <picture>
      <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
      {/* A exportação estática não usa o otimizador do next/image. */}
      <img
        src={`/img/${image.name}-${widths.at(-1)}.webp`}
        srcSet={srcSet('webp')}
        sizes={sizes}
        width={image.width}
        height={image.height}
        alt={alt}
        className={className}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
      />
    </picture>
  );
}
