import { properties, type Property } from '../content/properties.ts';

const number = new Intl.NumberFormat('pt-BR');

export const typeLabel = { galpao: 'Galpão', terreno: 'Terreno' } as const;

export const availabilityLabel = (available: boolean) => (available ? 'Disponível para locação' : 'Ocupado');

export const propertyPath = (slug: string) => `/imoveis/${slug}/`;

export const findProperty = (slug: string) => properties.find((property) => property.slug === slug);

/** Medidas principais. Campos sem informação ficam de fora, exceto a área. */
export function propertySpecs({ areaM2, ceilingHeightM, yardM2 }: Property) {
  return [
    { label: 'Área', value: areaM2 ? `${number.format(areaM2)} m²` : 'Sob consulta' },
    ...(ceilingHeightM ? [{ label: 'Pé-direito', value: `${number.format(ceilingHeightM)} m` }] : []),
    ...(yardM2 ? [{ label: 'Pátio', value: `${number.format(yardM2)} m²` }] : []),
  ];
}

/** Até três imóveis disponíveis, com os do mesmo tipo primeiro. */
export function relatedProperties(current: Property): Property[] {
  return properties
    .filter(({ slug, available }) => available && slug !== current.slug)
    .sort((a, b) => Number(b.type === current.type) - Number(a.type === current.type))
    .slice(0, 3);
}

/** Slug do imóvel exibido na URL, ou undefined fora das páginas de imóvel. */
export function propertySlugFromPath(pathname: string): string | undefined {
  const slug = pathname.match(/^\/imoveis\/([^/]+)/)?.[1];
  return slug && findProperty(slug)?.slug;
}
