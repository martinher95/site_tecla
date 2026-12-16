import { Check } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/json-ld';
import { PropertyCard } from '@/components/property-card';
import { WhatsAppLink } from '@/components/whatsapp-link';
import { ZoomablePicture } from '@/components/zoomable-picture';
import { properties } from '@/content/properties';
import { distances, site } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';
import { availabilityLabel, findProperty, propertyPath, propertySpecs, relatedProperties, typeLabel } from '@/lib/property';
import { propertyMessage } from '@/lib/whatsapp';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return properties.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const property = findProperty((await params).slug);
  if (!property) return {};
  return pageMetadata({
    title: `${property.name} em Garuva/SC`,
    description: property.summary,
    path: propertyPath(property.slug),
    imageFile: property.image.file,
  });
}

export default async function PropertyPage({ params }: PageProps) {
  const property = findProperty((await params).slug);
  if (!property) notFound();

  const { name, type, available, summary, completed, features, image, extraImage } = property;
  const specs = [...propertySpecs(property), ...(completed ? [{ label: 'Conclusão', value: completed }] : [])];
  const { realEstate } = site.phones;
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { name: 'Início', path: '/' },
      { name: 'Imóveis', path: '/imoveis/' },
      { name, path: propertyPath(property.slug) },
    ].map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: `${site.url}${item.path}` })),
  };

  return (
    <>
      <JsonLd data={breadcrumb} />
      <div data-position="imovel" data-property={property.slug} className="shell py-8 md:py-12">
        <nav aria-label="Você está em">
          <ol className="flex flex-wrap gap-2 text-steel">
            <li><Link href="/" className="underline hover:text-navy">Início</Link></li>
            <li aria-hidden>/</li>
            <li><Link href="/imoveis/" className="underline hover:text-navy">Imóveis</Link></li>
            <li aria-hidden>/</li>
            <li aria-current="page">{name}</li>
          </ol>
        </nav>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
          <div className="grid gap-4">
            <ZoomablePicture file={image.file} alt={image.alt} priority />
            {extraImage && <ZoomablePicture file={extraImage.file} alt={extraImage.alt} />}
          </div>
          <div>
            <p className="flex flex-wrap gap-x-4 font-medium text-steel">
              {typeLabel[type]}
              <span className={available ? 'text-whats' : ''}>{availabilityLabel(available)}</span>
            </p>
            <h1 className="mt-1 text-4xl font-semibold tracking-tight text-navy md:text-5xl">{name}</h1>
            <p className="mt-4 text-lg text-steel">{summary}</p>
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {specs.map(({ label, value }) => (
                <div key={label} className="flex justify-between gap-4 py-3">
                  <dt className="text-steel">{label}</dt>
                  <dd className="text-right font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            {available ? (
              <div className="mt-6 grid gap-3">
                <WhatsAppLink message={propertyMessage(name)}>Consultar {name}</WhatsAppLink>
                <a href={`tel:+${realEstate.number}`} className="btn border border-navy text-navy hover:bg-mist">
                  Ligar para {realEstate.display}
                </a>
              </div>
            ) : (
              <Link href="/imoveis/" className="btn mt-6 w-full bg-navy text-white hover:bg-ink">Ver imóveis disponíveis</Link>
            )}
          </div>
        </div>
      </div>

      <section className="bg-mist py-12 md:py-16">
        <div className="shell grid gap-10 md:grid-cols-2 lg:gap-12">
          {features.length > 0 && (
            <div>
              <h2 className="text-2xl font-semibold text-navy">Características</h2>
              <ul className="mt-5 space-y-3">
                {features.map((feature) => (
                  <li key={feature} className="flex gap-3">
                    <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-brand" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h2 className="text-2xl font-semibold text-navy">Distâncias a partir do parque</h2>
            <dl className="mt-5 divide-y divide-line border-y border-line">
              {distances.slice(0, 4).map(({ place, km }) => (
                <div key={place} className="flex justify-between gap-4 py-3">
                  <dt>{place}</dt>
                  <dd className="font-semibold whitespace-nowrap">{km} km</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="shell py-12 md:py-16">
        <h2 className="text-3xl font-semibold tracking-tight text-navy">Outros imóveis disponíveis</h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {relatedProperties(property).map((related) => (
            <li key={related.slug}><PropertyCard property={related} /></li>
          ))}
        </ul>
      </section>
    </>
  );
}
