import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { properties } from '../src/content/properties.ts';
import { site } from '../src/content/site.ts';

const code = readFileSync(new URL('../scripts/cloudfront-redirects.js', import.meta.url), 'utf8');

/** Destino do redirecionamento, ou null quando o pedido segue para o S3. */
function locationFor(uri: string, host = 'teclaparque.com', querystring: object = {}): string | null {
  const event = { request: { uri, querystring, headers: { host: { value: host } } } };
  const result = runInNewContext(`${code}\nhandler(event)`, { event });
  return result.statusCode === 301 ? result.headers.location.value : null;
}

test('CloudFront entrega páginas e arquivos sem redirecionar', () => {
  for (const uri of ['/', '/imoveis/', '/imoveis/galpao-1/', '/robots.txt', '/img/galpao1-480.avif', '/nao-existe/']) {
    assert.equal(locationFor(uri), null, uri);
  }
});

test('CloudFront leva cada página antiga à página nova do imóvel', () => {
  for (const { slug, legacyPath } of properties) {
    if (legacyPath) assert.equal(locationFor(legacyPath), `${site.url}/imoveis/${slug}/`);
  }
});

test('CloudFront corrige www e barra final em um único redirecionamento', () => {
  assert.equal(locationFor('/imoveis'), `${site.url}/imoveis/`);
  assert.equal(locationFor('/', 'www.teclaparque.com'), `${site.url}/`);
  assert.equal(locationFor('/galpao1-details.html', 'www.teclaparque.com'), `${site.url}/imoveis/galpao-1/`);
});

test('CloudFront mantém os parâmetros de campanha', () => {
  const query = { utm_source: { value: 'google' }, tag: { value: 'a', multiValue: [{ value: 'a' }, { value: 'b' }] }, vazio: { value: '' } };
  assert.equal(locationFor('/imoveis', undefined, query), `${site.url}/imoveis/?utm_source=google&tag=a&tag=b&vazio`);
});

test('CloudFront nunca redireciona para outro domínio', () => {
  assert.ok(locationFor('//exemplo.com/pagina')!.startsWith(`${site.url}/`));
});
