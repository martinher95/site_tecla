'use client';

import { Phone } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { WhatsAppLink } from '@/components/whatsapp-link';
import { site } from '@/content/site';
import { findProperty, propertySlugFromPath } from '@/lib/property';
import { propertyMessage } from '@/lib/whatsapp';

export function MobileContactBar() {
  const slug = propertySlugFromPath(usePathname());
  const property = slug ? findProperty(slug) : undefined;
  const message = property?.available ? propertyMessage(property.name) : undefined;

  return (
    <aside data-position="barra_celular" data-property={slug} aria-label="Contato rápido" className="fixed inset-x-0 bottom-0 z-30 flex gap-3 border-t border-line bg-white p-3 md:hidden">
      <a href={`tel:+${site.phones.realEstate.number}`} className="btn flex-1 border border-navy text-navy">
        <Phone aria-hidden className="size-5" />
        Ligar
      </a>
      <WhatsAppLink message={message} className="flex-1">WhatsApp</WhatsAppLink>
    </aside>
  );
}
