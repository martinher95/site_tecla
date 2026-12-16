import { PropertyExplorer } from '@/components/property-explorer';
import { pageMetadata } from '@/lib/metadata';

const description = 'Galpões e terrenos industriais para locação no Tecla Parque Industrial, em Garuva/SC.';

export const metadata = pageMetadata({ title: 'Imóveis para locação', description, path: '/imoveis/' });

export default function PropertiesPage() {
  return (
    <div className="shell py-12 md:py-16">
      <h1 className="text-4xl font-semibold tracking-tight text-navy md:text-5xl">Imóveis para locação</h1>
      <p className="mt-3 max-w-2xl text-lg text-steel">{description}</p>
      <h2 className="sr-only">Lista de imóveis</h2>
      <PropertyExplorer priorityFirst />
    </div>
  );
}
