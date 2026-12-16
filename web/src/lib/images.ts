/** Larguras geradas por `npm run images`, em AVIF e WebP. */
export const imageWidths = [480, 800, 1200, 1600] as const;

export interface ImageAsset {
  name: string;
  width: number;
  height: number;
}

/** Larguras disponíveis sem ampliar a imagem original. */
export function widthsFor(originalWidth: number): number[] {
  const widths = imageWidths.filter((width) => width < originalWidth);
  return [...widths, Math.min(originalWidth, 1600)];
}
