#!/usr/bin/env bash
# Publica o site no S3. Feito para o AWS CloudShell.
#   bash deploy.sh <bucket>            consulta, faz backup e mostra a prévia
#   bash deploy.sh <bucket> --publicar envia os arquivos
# Nunca apaga arquivos do bucket nem altera permissões ou configurações.
set -euo pipefail

bucket=${1:?Informe o nome do bucket}
mode=${2:-}
here=$(cd "$(dirname "$0")" && pwd)
site="$here/site"
backup="$HOME/backup-$bucket"

[[ -f "$site/index.html" ]] || { echo "Pasta do site não encontrada: $site"; exit 1; }
[[ -z "$mode" || "$mode" == --publicar ]] || { echo "Opção desconhecida: $mode"; exit 1; }

if [[ -z "$mode" ]]; then
  echo "== Conta e bucket"
  aws sts get-caller-identity --query Account --output text
  aws s3api get-bucket-location --bucket "$bucket" --output text
  echo "== Hospedagem de site (o documento de erro deve ser 404.html)"
  aws s3api get-bucket-website --bucket "$bucket" || echo "Hospedagem de site não configurada"
  echo "== Acesso público pela política (deve ser True)"
  aws s3api get-bucket-policy-status --bucket "$bucket" --query PolicyStatus.IsPublic --output text || echo "Bucket sem política: os arquivos novos podem ficar privados"
  echo "== Backup em $backup"
  rm -f "$backup/.completo"
  mkdir -p "$backup"
  # Copia por pasta e pula logs/, que tem arquivos demais e não faz parte do site.
  list() { aws s3api list-objects-v2 --bucket "$bucket" --delimiter / --query "$1" --output text | tr '\t' '\n' | grep -vx None || true; }
  list 'CommonPrefixes[].Prefix' | while read -r prefix; do
    [[ "$prefix" == logs/ ]] || aws s3 cp "s3://$bucket/$prefix" "$backup/$prefix" --recursive --only-show-errors </dev/null
  done
  list 'Contents[].Key' | while read -r key; do
    aws s3 cp "s3://$bucket/$key" "$backup/$key" --only-show-errors </dev/null
  done
  [[ -f "$backup/index.html" ]] || { echo "Backup incompleto: index.html não foi copiado"; exit 1; }
  tar -czf "$backup.tar.gz" -C "$HOME" "$(basename "$backup")"
  touch "$backup/.completo"
  echo "$(find "$backup" -type f ! -name .completo | wc -l) arquivos salvos"
  echo "== Arquivos atuais que serão substituídos"
  (cd "$site" && find . -type f) | sed 's|^\./||' | while read -r file; do
    if [[ -f "$backup/$file" ]]; then echo "  $file"; fi
  done
  echo "== Total a enviar: $(find "$site" -type f | wc -l) arquivos. Nada foi publicado."
  exit 0
fi

[[ -f "$backup/.completo" ]] || { echo "Execute antes sem --publicar, para fazer o backup."; exit 1; }

# Arquivos com hash no nome primeiro, para as páginas novas já os encontrarem.
aws s3 cp "$site/_next/static" "s3://$bucket/_next/static" --recursive --only-show-errors \
  --cache-control "public,max-age=31536000,immutable"
aws s3 cp "$site/img" "s3://$bucket/img" --recursive --only-show-errors --cache-control "public,max-age=86400" \
  --exclude "*.avif"
aws s3 cp "$site/img" "s3://$bucket/img" --recursive --only-show-errors --cache-control "public,max-age=86400" \
  --exclude "*" --include "*.avif" --content-type image/avif
aws s3 cp "$site" "s3://$bucket" --recursive --only-show-errors \
  --exclude "_next/static/*" --exclude "img/*" --cache-control "public,max-age=0,must-revalidate"

# Endereços do site antigo: o S3 responde 301 para as páginas novas.
while read -r old new; do
  aws s3api put-object --bucket "$bucket" --key "$old" --content-type "text/html" \
    --cache-control "public,max-age=0,must-revalidate" --website-redirect-location "/imoveis/$new/" >/dev/null
done <<'REDIRECTS'
galpao1-details.html galpao-1
galpao2-details.html galpao-2
galpao3-details.html galpao-3
banca-details.html banca-santa-fe
REDIRECTS

echo "Publicado. Backup do site anterior: $backup.tar.gz"
