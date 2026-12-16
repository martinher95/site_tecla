import { ChevronDown } from 'lucide-react';
import type { CSSProperties } from 'react';
import { ContactForm } from '@/components/contact-form';
import { JsonLd } from '@/components/json-ld';
import { LocationMap } from '@/components/location-map';
import { Picture } from '@/components/picture';
import { PropertyExplorer } from '@/components/property-explorer';
import { WhatsAppLink } from '@/components/whatsapp-link';
import { distances, faq, hero, highlights, milestones, services, site } from '@/content/site';
import { pageMetadata } from '@/lib/metadata';

export const metadata = pageMetadata({
  title: `${hero.title} | Tecla`,
  description: hero.description,
  path: '/',
  absoluteTitle: true,
});

const business = {
  '@type': 'LocalBusiness',
  name: site.name,
  url: site.url,
  image: `${site.url}/img/galpao1-og.jpg`,
  telephone: `+${site.phones.realEstate.number}`,
  email: site.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: `${site.address.street}, ${site.address.district}`,
    addressLocality: site.address.city,
    addressRegion: site.address.state,
    postalCode: site.address.postalCode,
    addressCountry: 'BR',
  },
  sameAs: Object.values(site.social),
};

const heading = 'text-3xl font-semibold tracking-tight text-balance text-navy md:text-4xl';
const farthest = Math.max(...distances.map(({ km }) => km));

export default function HomePage() {
  return (
    <>
      <JsonLd data={business} />
      <section data-position="topo" className="bg-ink text-white">
        <div className="grid lg:grid-cols-2">
          <div className="flex flex-col justify-center px-5 py-12 lg:py-24 lg:pr-14 lg:pl-[max(1.25rem,calc(100%-36.75rem))]">
            <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight text-balance md:text-5xl xl:text-6xl">{hero.title}</h1>
            <p className="mt-5 max-w-xl text-lg text-white/85">{hero.description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#imoveis" className="btn bg-amber text-ink hover:bg-[#ffcb5e]">Ver imóveis</a>
              <WhatsAppLink>Falar no WhatsApp</WhatsAppLink>
            </div>
          </div>
          <Picture file="aerea-galpoes.jpg" alt="Vista aérea de três galpões do parque, com pátio e morros ao fundo" sizes="(min-width: 1024px) 50vw, 100vw" priority className="h-64 w-full object-cover object-[30%_50%] sm:h-96 lg:h-full lg:max-h-[42rem]" />
        </div>
      </section>

      <section aria-label="Números do parque" className="border-b border-line">
        <dl className="shell grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {highlights.map(({ value, label }) => (
            <div key={label} className="flex flex-col-reverse py-5 sm:px-8 sm:py-8 sm:first:pl-0">
              <dt className="text-steel">{label}</dt>
              <dd className="text-3xl font-semibold text-navy md:text-4xl">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="imoveis" className="shell py-16 md:py-24">
        <h2 className={heading}>Encontre o espaço para a sua operação</h2>
        <p className="mt-3 max-w-2xl text-lg text-steel">Galpões prontos e terrenos, somente para locação.</p>
        <PropertyExplorer />
      </section>

      <section id="localizacao" className="bg-mist py-16 md:py-24">
        <div className="shell grid items-start gap-12 lg:grid-cols-2">
          <div>
            <h2 className={heading}>Perto da BR-101, entre Joinville e Curitiba</h2>
            <p className="mt-3 text-lg text-steel">Distâncias aproximadas a partir do parque.</p>
            <dl className="mt-8 space-y-4">
              {distances.map(({ place, km }) => (
                <div
                  key={place}
                  className="distance-bar flex items-baseline justify-between gap-4 pb-3"
                  style={{ '--bar': `${(km / farthest) * 100}%` } as CSSProperties}
                >
                  <dt>{place}</dt>
                  <dd className="font-semibold whitespace-nowrap text-navy">{km} km</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="grid gap-6">
            <Picture file="area_grv.svg-2.png" alt="Vista aérea da área do parque industrial" sizes="(min-width: 1024px) 560px, 100vw" className="h-auto w-full rounded-lg" />
            <LocationMap />
          </div>
        </div>
      </section>

      <section id="servicos" className="shell py-16 md:py-24">
        <h2 className={heading}>Da área livre ao galpão em operação</h2>
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {services.map(({ title, description }) => (
            <li key={title} className="border-t-4 border-navy pt-5">
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-steel">{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="sobre" className="border-t border-line">
        <div className="shell grid gap-10 py-16 md:py-24 lg:grid-cols-[2fr_3fr]">
          <div>
            <h2 className={heading}>Um parque em expansão desde 2012</h2>
            <p className="mt-4 text-lg text-steel">A Tecla é um parque industrial e retroportuário em Garuva, no norte de Santa Catarina, com espaço para empresas de todos os portes.</p>
          </div>
          <ol className="divide-y divide-line border-y border-line">
            {milestones.map(({ year, text }) => (
              <li key={year} className="grid gap-1 py-5 sm:grid-cols-[6rem_1fr]">
                <span className="text-2xl font-semibold text-navy">{year}</span>
                <p className="text-lg">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-mist py-16 md:py-24">
        <div className="shell grid gap-10 lg:grid-cols-[2fr_3fr]">
          <h2 className={heading}>Dúvidas frequentes</h2>
          <div className="divide-y divide-line border-y border-line">
            {faq.map(({ id, question, answer }) => (
              <details key={id} id={id} name="faq" className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold">
                  {question}
                  <ChevronDown aria-hidden className="size-5 shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-6 text-steel">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contato" data-position="contato" className="bg-navy py-16 text-white md:py-24">
        <div className="shell grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">Fale com a equipe da Tecla</h2>
            <ul className="mt-8 divide-y divide-white/20 border-y border-white/20">
              {Object.values(site.phones).map(({ label, display, number }) => (
                <li key={number}>
                  <a href={`tel:+${number}`} className="flex justify-between gap-4 py-4 hover:underline">
                    <span>{label}</span>
                    <span className="font-semibold">{display}</span>
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${site.email}`} className="flex flex-wrap justify-between gap-x-4 py-4 hover:underline">
                  <span>E-mail</span>
                  <span className="font-semibold">{site.email}</span>
                </a>
              </li>
            </ul>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
