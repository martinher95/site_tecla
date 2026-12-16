export type ConsentChoice = 'granted' | 'denied';

const storageKey = 'tecla-consent';
const changeEvent = 'tecla-consent-change';
const validityMs = 365 * 24 * 60 * 60 * 1000;

/** Usado quando o navegador bloqueia o localStorage. */
let memory: string | null = null;
let reopened = false;

export function serializeConsent(choice: ConsentChoice, now = Date.now()): string {
  return JSON.stringify({ choice, savedAt: now });
}

/** Retorna null quando não há escolha válida ou ela tem mais de 12 meses. */
export function parseConsent(raw: string | null, now = Date.now()): ConsentChoice | null {
  if (!raw) return null;
  try {
    const { choice, savedAt } = JSON.parse(raw) as { choice?: unknown; savedAt?: unknown };
    if (choice !== 'granted' && choice !== 'denied') return null;
    return typeof savedAt === 'number' && now - savedAt < validityMs ? choice : null;
  } catch {
    return null;
  }
}

export function getConsent(): ConsentChoice | null {
  try {
    return parseConsent(localStorage.getItem(storageKey) ?? memory);
  } catch {
    return parseConsent(memory);
  }
}

export const isConsentBannerOpen = () => reopened || getConsent() === null;

export function subscribeConsent(listener: () => void) {
  window.addEventListener(changeEvent, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(changeEvent, listener);
    window.removeEventListener('storage', listener);
  };
}

const notify = () => window.dispatchEvent(new Event(changeEvent));

export function saveConsent(choice: ConsentChoice) {
  memory = serializeConsent(choice);
  reopened = false;
  try {
    localStorage.setItem(storageKey, memory);
  } catch {
    // Sem localStorage, a escolha vale até a página ser recarregada.
  }
  notify();
}

export function reopenConsent() {
  reopened = true;
  notify();
}
