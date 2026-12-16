// Função do CloudFront (viewer request, cloudfront-js-2.0). Responde 301 para:
// www, páginas do site antigo e endereços sem a barra final. Assim o S3 nunca
// redireciona para o endereço técnico dele. Publicada por https.sh.
const origin = 'https://teclaparque.com';
const legacy = {
  '/galpao1-details.html': '/imoveis/galpao-1/',
  '/galpao2-details.html': '/imoveis/galpao-2/',
  '/galpao3-details.html': '/imoveis/galpao-3/',
  '/banca-details.html': '/imoveis/banca-santa-fe/',
};

function queryOf(querystring) {
  const pairs = [];
  // O CloudFront não aceita for...of.
  Object.keys(querystring).forEach((key) => {
    const entry = querystring[key];
    (entry.multiValue || [entry]).forEach((item) => pairs.push(item.value ? `${key}=${item.value}` : key));
  });
  return pairs.length > 0 ? `?${pairs.join('&')}` : '';
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- chamada pelo CloudFront
function handler(event) {
  const request = event.request;
  let path = legacy[request.uri] || request.uri;
  const lastSegment = path.slice(path.lastIndexOf('/') + 1);
  if (lastSegment && !lastSegment.includes('.')) path += '/';

  const isWww = request.headers.host && request.headers.host.value.startsWith('www.');
  if (!isWww && path === request.uri) return request;
  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    headers: { location: { value: origin + path + queryOf(request.querystring) } },
  };
}
