import { site } from '../content/site.ts';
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

const configuredId = process.env.NEXT_PUBLIC_GA_ID ?? site.analyticsId;

/** Vazio quando o Analytics está desligado: nada externo carrega e o aviso de cookies não aparece. */
export const analyticsId = /^G-[A-Z0-9]+$/.test(configuredId) ? configuredId : '';

let loaded = false;

// O Google só reconhece o objeto `arguments`, não um array.
const gtag: (...args: unknown[]) => void = function () {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer?.push(arguments);
};

/** Carrega o Analytics. Chame somente depois do consentimento. */
export function loadAnalytics() {
  if (loaded || !analyticsId) return;
  loaded = true;
  window.dataLayer ??= [];
  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('consent', 'update', { analytics_storage: 'granted' });
  gtag('js', new Date());
  gtag('config', analyticsId);
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsId}`;
  document.head.append(script);
}

/** Revoga a medição: apaga os cookies do Analytics e recarrega sem ele. */
export function unloadAnalytics() {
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
  if (!loaded || getConsent() !== 'granted') return;
  gtag('event', event, params);
}

export function contactEvent(href: string): EventName | null {
  if (href.startsWith('https://wa.me/')) return 'whatsapp_click';
  if (href.startsWith('tel:')) return 'phone_click';
  if (href.startsWith('mailto:')) return 'email_click';
  return null;
}
