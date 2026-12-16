'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { PropertyCard } from '@/components/property-card';
import { filterProperties, parseFilter, type PropertyFilter } from '@/content/properties';
import { track } from '@/lib/analytics';

const filters: { value: PropertyFilter; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'galpao', label: 'Galpões' },
  { value: 'terreno', label: 'Terrenos' },
];

function applyFilter(filter: PropertyFilter) {
  const query = filter === 'todos' ? '' : `?tipo=${filter}`;
  window.history.replaceState(null, '', `${window.location.pathname}${query}`);
  track('property_filter', { filter });
}

interface ExplorerProps {
  /** Carrega antes a primeira foto, quando a lista abre a página. */
  priorityFirst?: boolean;
}

function PropertyResults({ filter, priorityFirst }: ExplorerProps & { filter: PropertyFilter }) {
  const visible = filterProperties(filter);

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar imóveis por tipo">
        {filters.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => applyFilter(value)}
            className="btn border border-navy text-navy aria-pressed:bg-navy aria-pressed:text-white"
          >
            {label}
          </button>
        ))}
        <p role="status" className="ml-2 text-steel">{visible.length} imóveis</p>
      </div>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((property, index) => (
          <li key={property.slug}><PropertyCard property={property} priority={priorityFirst && index === 0} /></li>
        ))}
      </ul>
    </>
  );
}

function FilteredByUrl(props: ExplorerProps) {
  return <PropertyResults {...props} filter={parseFilter(useSearchParams().get('tipo'))} />;
}

/** O filtro vive na URL (?tipo=). O HTML estático já traz a lista completa. */
export function PropertyExplorer(props: ExplorerProps) {
  return (
    <Suspense fallback={<PropertyResults {...props} filter="todos" />}>
      <FilteredByUrl {...props} />
    </Suspense>
  );
}
