'use client';

import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { isConsentBannerOpen, reopenConsent, saveConsent, subscribeConsent } from '@/lib/consent';

const choiceButton = 'btn flex-1 border border-navy text-navy hover:bg-mist';

export function ConsentBanner() {
  const open = useSyncExternalStore(subscribeConsent, isConsentBannerOpen, () => false);
  if (!open) return null;

  return (
    <section
      aria-label="Aviso de cookies"
      className="fixed inset-x-3 bottom-21 z-30 rounded-lg border border-line bg-white p-5 shadow-xl md:inset-x-auto md:right-5 md:bottom-5 md:w-md"
    >
      <p>
        Podemos usar cookies para medir visitas e melhorar o site? Eles só são ativados se você aceitar.{' '}
        <Link href="/privacidade/" className="font-medium text-brand underline">Saiba mais</Link>
      </p>
      <div className="mt-4 flex gap-3">
        <button type="button" className={choiceButton} onClick={() => saveConsent('denied')}>Recusar</button>
        <button type="button" className={choiceButton} onClick={() => saveConsent('granted')}>Aceitar</button>
      </div>
    </section>
  );
}

export function ConsentPreferencesButton() {
  return (
    <button type="button" onClick={reopenConsent} className="cursor-pointer underline hover:text-white">
      Preferências de cookies
    </button>
  );
}
