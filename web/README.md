# Site Tecla Parque Industrial

Site estático em Next.js, React, TypeScript e Tailwind CSS. Requer Node 24 ou superior.

## Comandos
| Comando | Uso |
|---|---|
| `npm ci` | Instala as dependências |
| `npm run dev` | Abre o site em desenvolvimento |
| `npm run images` | Gera as imagens otimizadas |
| `npm run build` | Gera o site estático em `out/` |
| `npm run preview` | Abre o site de `out/` como ele ficará no S3 |
| `npm run test:e2e` | Testa no navegador, com acessibilidade. Antes, execute `npx playwright install chromium` |
| `npm test`, `npm run lint`, `npm run typecheck` | Validações |

## Incluir ou alterar um imóvel
1. Coloque a foto em `../assets/img/portfolio/`.
2. Edite `src/content/properties.ts`. Medidas sem valor não aparecem na página.
3. Execute `npm run images` e `npm run build`.

Para marcar um imóvel como ocupado, use `available: false`.

## Variáveis de ambiente
Copie `.env.example` para `.env.local`. Os valores entram no site durante o build:
depois de alterá-los, compile e publique de novo.

## Google Analytics
O ID de medição fica em `src/content/site.ts` e só é carregado depois que o visitante aceita os
cookies. Para desligar a medição e o aviso em um build, use `NEXT_PUBLIC_GA_ID=` (vazio).

Além das visitas, o site envia `whatsapp_click`, `phone_click`, `email_click`, `property_view`,
`property_filter` e `map_open`. No Analytics, marque os três cliques de contato como eventos
principais e registre `position`, `property` e `filter` como dimensões personalizadas.

Não adicione também um contêiner do Tag Manager com o mesmo ID: isso duplicaria a contagem.
Nunca envie ao Google o texto da mensagem ou dados pessoais.

## Search Console
Cadastre o domínio em search.google.com/search-console, confirme por DNS e envie
`https://teclaparque.com/sitemap.xml`.

## Homologação
Compile com `NEXT_PUBLIC_NOINDEX=true`. Não use esse valor em produção.

## Publicação no S3
O roteiro `scripts/deploy.sh` roda no AWS CloudShell, dentro do console da AWS:

1. Execute `npm run build` e `npm run package`, que gera `tecla-deploy.zip`.
2. No CloudShell, use **Actions > Upload file** para enviar o arquivo.
3. Execute `unzip -oq tecla-deploy.zip -d tecla && bash tecla/deploy.sh NOME-DO-BUCKET`.
   Isso faz o backup e mostra a prévia, sem publicar.
4. Baixe o backup e só então repita o comando com `--publicar` no final.

Para voltar à versão anterior: `aws s3 cp ~/backup-NOME-DO-BUCKET s3://NOME-DO-BUCKET --recursive --exclude .completo`.

## HTTPS
O CloudFront atende `teclaparque.com` e `www` com HTTPS e busca os arquivos no S3. O roteiro
`scripts/https.sh` vai no mesmo pacote e roda no CloudShell, nesta ordem:

1. `bash tecla/https.sh certificado`
2. `bash tecla/https.sh cloudfront`, que não altera o site no ar. Execute de novo quando mudar
   `scripts/cloudfront-redirects.js`.
3. `bash tecla/https.sh dns`

Para voltar ao S3 sem HTTPS: `bash tecla/https.sh desfazer`.

As páginas são revalidadas a cada visita. As imagens ficam até 24 horas em cache: ao trocar uma foto,
use outro nome de arquivo.
