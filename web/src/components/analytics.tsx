'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { contactEvent, loadAnalytics, track, unloadAnalytics } from '@/lib/analytics';
import { getConsent, subscribeConsent } from '@/lib/consent';
import { propertySlugFromPath } from '@/lib/property';

function trackContactClick(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  const name = link && contactEvent(link.href);
  if (!name) return;
  const property = link.closest<HTMLElement>('[data-property]')?.dataset.property;
  const position = link.closest<HTMLElement>('[data-position]')?.dataset.position ?? 'pagina';
  track(name, { position, ...(property && { property }) });
}

export function Analytics() {
  const consent = useSyncExternalStore(subscribeConsent, getConsent, () => null);
  const pathname = usePathname();

  useEffect(() => {
    if (consent === 'granted') loadAnalytics();
    if (consent === 'denied') unloadAnalytics();
  }, [consent]);

  useEffect(() => {
    const property = propertySlugFromPath(pathname);
    if (consent === 'granted' && property) track('property_view', { property });
  }, [consent, pathname]);

  useEffect(() => {
    document.addEventListener('click', trackContactClick);
    return () => document.removeEventListener('click', trackContactClick);
  }, []);

  return null;
}
