'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Logo } from '@/components/logo';
import { WhatsAppLink } from '@/components/whatsapp-link';
import { navigation } from '@/content/navigation';

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header
      data-position="cabecalho"
      className="sticky top-0 z-40 border-b border-line bg-white"
      onKeyDown={(event) => event.key === 'Escape' && close()}
    >
      <div className="shell flex h-18 items-center justify-between gap-6">
        <Link href="/" aria-label="Tecla Parque Industrial, página inicial" onClick={close}>
          <Logo />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-7 md:flex">
          {navigation.map(({ href, label }) => (
            <Link key={href} href={href} className="py-2 font-medium text-navy hover:text-brand hover:underline hover:underline-offset-8">
              {label}
            </Link>
          ))}
          <WhatsAppLink className="hidden lg:inline-flex">Falar no WhatsApp</WhatsAppLink>
        </nav>
        <button
          type="button"
          className="-mr-2 grid size-12 place-items-center text-navy md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      <nav id="menu-mobile" aria-label="Menu" hidden={!open} className="border-t border-line md:hidden">
        <ul className="shell divide-y divide-line">
          {navigation.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} onClick={close} className="block py-4 text-lg font-medium text-navy">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
