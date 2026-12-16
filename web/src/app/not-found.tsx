import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Página não encontrada' };

export default function NotFound() {
  return (
    <div className="shell py-24">
      <h1 className="text-4xl font-semibold tracking-tight text-navy">Página não encontrada</h1>
      <p className="mt-4 text-lg text-steel">O endereço pode ter mudado. Veja os imóveis ou volte ao início.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/imoveis/" className="btn bg-navy text-white hover:bg-ink">Ver imóveis</Link>
        <Link href="/" className="btn border border-navy text-navy hover:bg-mist">Ir para o início</Link>
      </div>
    </div>
  );
}
