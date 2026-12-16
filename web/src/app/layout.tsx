import type { Metadata } from 'next';
import { Archivo } from 'next/font/google';
import type { ReactNode } from 'react';
import { Analytics } from '@/components/analytics';
import { ConsentBanner } from '@/components/consent-banner';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { MobileContactBar } from '@/components/mobile-contact-bar';
import { hero, site } from '@/content/site';
import { analyticsId } from '@/lib/analytics';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${hero.title} | Tecla`, template: `%s | ${site.name}` },
  description: hero.description,
  robots: process.env.NEXT_PUBLIC_NOINDEX === 'true' ? { index: false, follow: false } : undefined,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={archivo.variable} data-scroll-behavior="smooth">
      <body className="bg-white pb-18 font-sans text-ink antialiased md:pb-0">
        <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-3">
          Ir para o conteúdo
        </a>
        <Header />
        <main id="conteudo">{children}</main>
        <Footer />
        <MobileContactBar />
        {analyticsId && (
          <>
            <ConsentBanner />
            <Analytics />
          </>
        )}
      </body>
    </html>
  );
}
