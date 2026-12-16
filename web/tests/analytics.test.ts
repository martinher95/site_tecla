import assert from 'node:assert/strict';
import { test } from 'node:test';
import { analyticsId, contactEvent } from '../src/lib/analytics.ts';
import { parseConsent, serializeConsent } from '../src/lib/consent.ts';
import { propertySlugFromPath } from '../src/lib/property.ts';

const day = 24 * 60 * 60 * 1000;

test('consentimento é lido enquanto está válido e expira em 12 meses', () => {
  const saved = serializeConsent('granted', 0);
  assert.equal(parseConsent(saved, 364 * day), 'granted');
  assert.equal(parseConsent(saved, 365 * day), null);
  assert.equal(parseConsent(serializeConsent('denied', 0), day), 'denied');
});

test('consentimento ausente ou corrompido nunca vale como aceite', () => {
  for (const raw of [null, '', 'granted', '{', 'null', '{}', '{"choice":"granted"}', '{"choice":"sim","savedAt":0}']) {
    assert.equal(parseConsent(raw, day), null, String(raw));
  }
});

test('ID do Analytics tem o formato esperado', () => {
  assert.match(analyticsId, /^G-[A-Z0-9]{10}$/);
});

test('cliques de contato são identificados pelo link', () => {
  assert.equal(contactEvent('https://wa.me/5511999518465?text=a'), 'whatsapp_click');
  assert.equal(contactEvent('tel:+5511999518465'), 'phone_click');
  assert.equal(contactEvent('mailto:a@b.c'), 'email_click');
  assert.equal(contactEvent('https://teclaparque.com/'), null);
});

test('slug do imóvel só é extraído de páginas existentes', () => {
  assert.equal(propertySlugFromPath('/imoveis/galpao-1/'), 'galpao-1');
  assert.equal(propertySlugFromPath('/imoveis/'), undefined);
  assert.equal(propertySlugFromPath('/imoveis/inexistente/'), undefined);
});
