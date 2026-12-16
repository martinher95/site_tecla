import Link from 'next/link';
import { ConsentPreferencesButton } from '@/components/consent-banner';
import { navigation } from '@/content/navigation';
import { site } from '@/content/site';
import { analyticsId } from '@/lib/analytics';

export function Footer() {
  const { address, phones, social } = site;
  return (
    <footer data-position="rodape" className="bg-ink text-white">
      <div className="shell grid gap-10 py-14 md:grid-cols-3">
        <div>
          <p className="text-lg font-semibold">{site.name}</p>
          <address className="mt-3 leading-relaxed text-white/80 not-italic">
            {address.street}, {address.district}
            <br />
            {address.city}/{address.state}, {address.postalCode}
          </address>
        </div>
        <nav aria-label="Rodapé">
          <ul className="grid grid-cols-2 gap-x-6">
            {navigation.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="inline-block py-1.5 text-white/80 hover:text-white hover:underline">{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="text-white/80 [&_a]:inline-block [&_a]:py-1.5 [&_a:hover]:text-white [&_a:hover]:underline">
          <li><a href={`tel:+${phones.realEstate.number}`}>{phones.realEstate.display}</a></li>
          <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
          <li><a href={social.instagram} rel="noopener noreferrer" target="_blank">Instagram</a></li>
          <li><a href={social.facebook} rel="noopener noreferrer" target="_blank">Facebook</a></li>
        </ul>
      </div>
      <div className="shell flex flex-wrap gap-x-6 gap-y-3 border-t border-white/15 py-6 text-sm text-white/70">
        <p className="mr-auto">© {new Date().getFullYear()} {site.name}. Todos os direitos reservados.</p>
        <Link href="/privacidade/" className="underline hover:text-white">Política de privacidade</Link>
        {analyticsId && <ConsentPreferencesButton />}
      </div>
    </footer>
  );
}
