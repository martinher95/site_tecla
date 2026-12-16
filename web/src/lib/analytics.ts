import { getConsent } from './consent.ts';

type EventName =
  | 'whatsapp_click'
  | 'phone_click'
  | 'email_click'
  | 'property_view'
  | 'property_filter'
  | 'map_open';

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const configuredId = process.env.NEXT_PUBLIC_GTM_ID ?? '';

/** Vazio quando o GTM não está configurado: nenhuma tag carrega. */
export const gtmId = /^GTM-[A-Z0-9]+$/.test(configuredId) ? configuredId : '';

let loaded = false;

// O Consent Mode só reconhece o objeto `arguments`, não um array.
const gtag: (...args: unknown[]) => void = function () {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer?.push(arguments);
};

/** Carrega o GTM. Chame somente depois do consentimento. */
export function loadGtm() {
  if (loaded || !gtmId) return;
  loaded = true;
  window.dataLayer ??= [];
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('consent', 'update', { analytics_storage: 'granted' });
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`;
  document.head.append(script);
}

/** Revoga a medição: apaga os cookies do Analytics e recarrega sem o GTM. */
export function unloadGtm() {
  if (!loaded) return;
  const domain = location.hostname.replace(/^www\./, '');
  for (const cookie of document.cookie.split('; ')) {
    const name = cookie.split('=')[0] ?? '';
    if (!name.startsWith('_ga')) continue;
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`;
  }
  location.reload();
}

/** Nunca inclua o texto da mensagem nem dados pessoais nos parâmetros. */
export function track(event: EventName, params: Record<string, string> = {}) {
  if (!gtmId || getConsent() !== 'granted') return;
  (window.dataLayer ??= []).push({ event, ...params });
}

export function contactEvent(href: string): EventName | null {
  if (href.startsWith('https://wa.me/')) return 'whatsapp_click';
  if (href.startsWith('tel:')) return 'phone_click';
  if (href.startsWith('mailto:')) return 'email_click';
  return null;
}
