import Link from 'next/link';
import { Picture } from '@/components/picture';
import { WhatsAppLink } from '@/components/whatsapp-link';
import type { Property } from '@/content/properties';
import { availabilityLabel, propertyPath, propertySpecs, typeLabel } from '@/lib/property';
import { propertyMessage } from '@/lib/whatsapp';

interface PropertyCardProps {
  property: Property;
  /** Use quando a foto aparece na abertura da página. */
  priority?: boolean;
}

export function PropertyCard({ property, priority }: PropertyCardProps) {
  const { slug, name, type, available, summary, image } = property;
  const path = propertyPath(slug);

  return (
    <article data-position="lista" data-property={slug} className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white">
      <Link href={path} tabIndex={-1} aria-hidden>
        <Picture
          file={image.file}
          alt=""
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="aspect-[3/2] w-full object-cover"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center justify-between gap-3 text-sm font-medium text-steel">
          {typeLabel[type]}
          <span className={available ? 'text-whats' : ''}>{availabilityLabel(available)}</span>
        </p>
        <h3 className="mt-1 text-2xl font-semibold text-navy">
          <Link href={path} className="hover:underline">{name}</Link>
        </h3>
        <dl className="mt-4 flex flex-wrap gap-x-7 gap-y-3 border-y border-line py-3">
          {propertySpecs(property).map(({ label, value }) => (
            <div key={label}>
              <dt className="text-sm text-steel">{label}</dt>
              <dd className="text-lg font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 mb-5 text-steel">{summary}</p>
        <div className="mt-auto grid gap-3">
          {available && <WhatsAppLink message={propertyMessage(name)}>Consultar {name}</WhatsAppLink>}
          <Link href={path} className="btn border border-navy text-navy hover:bg-mist">
            Ver detalhes<span className="sr-only"> de {name}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
