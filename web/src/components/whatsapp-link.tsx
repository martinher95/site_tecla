import { MessageCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { site } from '@/content/site';
import { whatsappUrl } from '@/lib/whatsapp';

const defaultMessage = 'Olá! Gostaria de saber mais sobre os imóveis para locação no Tecla Parque Industrial.';

interface WhatsAppLinkProps {
  children: ReactNode;
  message?: string;
  className?: string;
}

export function WhatsAppLink({ children, message = defaultMessage, className = '' }: WhatsAppLinkProps) {
  return (
    <a
      href={whatsappUrl(site.phones.realEstate.number, message) ?? undefined}
      target="_blank"
      rel="noopener noreferrer"
      className={`btn bg-whats text-white hover:bg-[#0c5a2f] ${className}`}
    >
      <MessageCircle aria-hidden className="size-5" />
      {children}
      <span className="sr-only"> (abre em nova aba)</span>
    </a>
  );
}
