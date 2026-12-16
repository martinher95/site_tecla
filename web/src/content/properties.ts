import type manifest from './images.json';

export type PropertyType = 'galpao' | 'terreno';

export interface Property {
  slug: string;
  name: string;
  type: PropertyType;
  available: boolean;
  summary: string;
  /** Campos opcionais: só aparecem na página quando informados. */
  areaM2?: number;
  yardM2?: number;
  ceilingHeightM?: number;
  completed?: string;
  features: readonly string[];
  /** Arquivo original em assets/img/portfolio. */
  image: { file: keyof typeof manifest; alt: string };
  /** Segunda foto, com arquivo original em assets/img. */
  extraImage?: { file: keyof typeof manifest; alt: string };
  /** Página do site antigo que deve redirecionar para este imóvel. */
  legacyPath?: string;
}

export const properties: readonly Property[] = [
  {
    slug: 'galpao-1',
    name: 'Galpão 1',
    type: 'galpao',
    available: true,
    summary: 'Galpão com doca, escritório e pé-direito de 8 m, indicado para logística, distribuição e manufatura.',
    areaM2: 650,
    ceilingHeightM: 8,
    completed: 'Novembro de 2016',
    features: ['Doca para carga e descarga', 'Escritório de 28 m²', 'Banheiros'],
    image: { file: 'galpao1.jpeg', alt: 'Fachada do Galpão 1, com cerca e portão de acesso' },
    legacyPath: '/galpao1-details.html',
  },
  {
    slug: 'galpao-2',
    name: 'Galpão 2',
    type: 'galpao',
    available: true,
    summary: 'Galpão de 15 x 24 m com doca nivelada, para armazenagem de mercadorias e equipamentos.',
    areaM2: 360,
    ceilingHeightM: 6.5,
    completed: 'Julho de 2017',
    features: ['Doca nivelada', 'Dimensões de 15 x 24 m'],
    image: { file: 'galpao2.jpeg', alt: 'Galpão 2 visto do pátio, com máquinas ao lado' },
    legacyPath: '/galpao2-details.html',
  },
  {
    slug: 'galpao-3',
    name: 'Galpão 3',
    type: 'galpao',
    available: true,
    summary: 'Galpão com pátio de aproximadamente 10.000 m², para operações que precisam de área de manobra e estacionamento.',
    areaM2: 500,
    yardM2: 10000,
    ceilingHeightM: 8,
    completed: 'Janeiro de 2022',
    features: ['Banheiro interno', 'Espaço para carros e caminhões'],
    image: { file: 'galpao3.jpg', alt: 'Fachada lateral do Galpão 3 e pátio de brita' },
    extraImage: { file: 'aerea-galpoes.jpg', alt: 'Vista aérea do Galpão 3, à direita, com o pátio ao redor e os outros galpões ao lado' },
    legacyPath: '/galpao3-details.html',
  },
  {
    slug: 'banca-santa-fe',
    name: 'Banca Santa Fé',
    type: 'galpao',
    available: false,
    summary: 'Galpão comercial de esquina, entre a rodovia e o caminho que liga Garuva à Vila da Glória. Atualmente ocupado.',
    areaM2: 150,
    ceilingHeightM: 6,
    completed: 'Agosto de 2019',
    features: ['Localização de esquina'],
    image: { file: 'banca.jpeg', alt: 'Fachada amarela da Banca Santa Fé' },
    legacyPath: '/banca-details.html',
  },
  ...([
    { number: 1, file: 'terreno1.png' },
    { number: 2, file: 'terreno2.png' },
    { number: 3, file: 'terreno3.png' },
    { number: 4, file: 'terreno5.png' },
  ] as const).map(
    ({ number, file }): Property => ({
      slug: `terreno-${number}`,
      name: `Terreno ${number}`,
      type: 'terreno',
      available: true,
      summary: 'Terreno para uso industrial ou logístico. Consulte a área e as condições.',
      features: [],
      image: { file, alt: `Vista aérea com a área do Terreno ${number} destacada` },
    }),
  ),
];

export type PropertyFilter = PropertyType | 'todos';

export function parseFilter(value: string | null): PropertyFilter {
  return value === 'galpao' || value === 'terreno' ? value : 'todos';
}

export function filterProperties(filter: PropertyFilter): readonly Property[] {
  return filter === 'todos' ? properties : properties.filter(({ type }) => type === filter);
}
