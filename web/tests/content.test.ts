import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { filterProperties, parseFilter, properties } from '../src/content/properties.ts';
import * as content from '../src/content/site.ts';
import { findProperty, propertySpecs, relatedProperties } from '../src/lib/property.ts';
import { propertyMessage, whatsappUrl } from '../src/lib/whatsapp.ts';

const root = new URL('../../', import.meta.url);
const unique = (values: readonly string[]) => new Set(values).size === values.length;

test('WhatsApp preserva caracteres especiais na mensagem', () => {
  const message = 'Olá, quero galpão & terreno #1 100%\nUrgente?';
  const url = new URL(whatsappUrl(content.site.phones.realEstate.number, message)!);
  assert.equal(url.pathname, '/5511999518465');
  assert.equal(url.searchParams.get('text'), message);
  assert.equal(url.hash, '');
});

test('WhatsApp rejeita mensagem vazia ou só com espaços', () => {
  assert.equal(whatsappUrl('5511999518465', ''), null);
  assert.equal(whatsappUrl('5511999518465', ' \n '), null);
});

test('mensagem do imóvel cita o nome dele', () => {
  assert.match(propertyMessage('Galpão 1'), /Galpão 1/);
});

test('filtros retornam os imóveis esperados', () => {
  assert.equal(filterProperties('todos').length, 8);
  assert.equal(filterProperties('galpao').length, 4);
  assert.equal(filterProperties('terreno').length, 4);
  assert.equal(parseFilter('terreno'), 'terreno');
  assert.equal(parseFilter('invalido'), 'todos');
  assert.equal(parseFilter(null), 'todos');
});

test('somente a Banca está indisponível', () => {
  assert.deepEqual(properties.filter((p) => !p.available).map((p) => p.slug), ['banca-santa-fe']);
});

test('slugs e ids do FAQ são únicos', () => {
  assert.ok(unique(properties.map((p) => p.slug)));
  assert.ok(unique(content.faq.map((f) => f.id)));
});

test('imagens e páginas antigas referenciadas existem', () => {
  for (const { image, legacyPath } of properties) {
    assert.ok(existsSync(new URL(`assets/img/portfolio/${image.file}`, root)), image.file);
    if (legacyPath) assert.ok(existsSync(new URL(`.${legacyPath}`, root)), legacyPath);
  }
});

test('porto de Itapoá está a 39 km em todos os textos', () => {
  assert.equal(content.distances.find(({ place }) => place === 'Porto de Itapoá')?.km, 39);
  assert.equal(content.highlights.find(({ label }) => label.includes('Itapoá'))?.value, '39 km');
  assert.match(content.hero.description, /39 km do porto de Itapoá/);
});

test('ficha técnica omite medidas não informadas', () => {
  const labels = (slug: string) => propertySpecs(findProperty(slug)!).map(({ label }) => label);
  assert.deepEqual(labels('galpao-3'), ['Área', 'Pé-direito', 'Pátio']);
  assert.deepEqual(labels('terreno-1'), ['Área']);
  assert.equal(propertySpecs(findProperty('terreno-1')!)[0]?.value, 'Sob consulta');
});

test('relacionados excluem o imóvel atual e os ocupados', () => {
  for (const property of properties) {
    const related = relatedProperties(property);
    assert.equal(related.length, 3);
    assert.ok(related.every((r) => r.available && r.slug !== property.slug));
    assert.equal(related[0]?.type, property.type);
  }
});
