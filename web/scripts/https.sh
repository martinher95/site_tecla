#!/usr/bin/env bash
# Coloca o CloudFront com HTTPS na frente do site no S3. Feito para o AWS CloudShell.
#   bash https.sh certificado  pede o certificado e cria os registros de validação
#   bash https.sh cloudfront   cria a função e a distribuição (o site no ar não muda)
#   bash https.sh dns          aponta o domínio para o CloudFront
#   bash https.sh desfazer     volta o domínio para o S3
# Cada etapa pode ser repetida: o que já existe é reaproveitado.
set -euo pipefail
export AWS_PAGER='' AWS_DEFAULT_OUTPUT=text

domain=teclaparque.com
origin="$domain.s3-website-sa-east-1.amazonaws.com"
function=tecla-redirects
here=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

zone() { aws route53 list-hosted-zones-by-name --dns-name "$domain" --query "HostedZones[?Name=='$domain.'].Id | [0]"; }
certificate() { aws acm list-certificates --region us-east-1 --query "CertificateSummaryList[?DomainName=='$domain'].CertificateArn | [0]"; }
distribution() { aws cloudfront list-distributions --query "DistributionList.Items[?Aliases.Items && contains(Aliases.Items, '$domain')].$1 | [0]"; }

# Uso: alias_records <destino> <zona do destino> <ação do AAAA>
alias_records() {
  python3 - "$domain" "$@" <<'PY'
import json, sys
domain, target, zone, ipv6 = sys.argv[1:]
changes = [
    {"Action": action, "ResourceRecordSet": {"Name": name, "Type": kind, "AliasTarget": {
        "HostedZoneId": zone, "DNSName": target, "EvaluateTargetHealth": False}}}
    for name in (domain, "www." + domain)
    for kind, action in (("A", "UPSERT"), ("AAAA", ipv6))
    if action != "-"
]
print(json.dumps({"Changes": changes}))
PY
}

apply_records() {
  local change
  change=$(aws route53 change-resource-record-sets --hosted-zone-id "$(zone)" --change-batch "file://$1" --query ChangeInfo.Id)
  aws route53 wait resource-record-sets-changed --id "$change"
}

case "${1:-}" in
  certificado)
    arn=$(certificate)
    if [[ "$arn" == None ]]; then
      arn=$(aws acm request-certificate --region us-east-1 --domain-name "$domain" \
        --subject-alternative-names "www.$domain" --validation-method DNS --query CertificateArn)
    fi
    for _ in {1..12}; do
      aws acm describe-certificate --region us-east-1 --certificate-arn "$arn" --output json \
        --query 'Certificate.DomainValidationOptions[].ResourceRecord' > "$work/validation.json"
      [[ $(grep -c '"Value"' "$work/validation.json") == 2 ]] && break
      sleep 5
    done
    python3 - "$work/validation.json" > "$work/changes.json" <<'PY'
import json, sys
records = json.load(open(sys.argv[1]))
assert len(records) == 2, "A AWS ainda não gerou os registros de validação"
print(json.dumps({"Changes": [
    {"Action": "UPSERT", "ResourceRecordSet": {"Name": r["Name"], "Type": r["Type"], "TTL": 300,
     "ResourceRecords": [{"Value": r["Value"]}]}} for r in records]}))
PY
    apply_records "$work/changes.json"
    echo "Registros criados. Aguardando a emissão..."
    aws acm wait certificate-validated --region us-east-1 --certificate-arn "$arn"
    echo "Certificado emitido."
    ;;

  cloudfront)
    arn=$(certificate)
    [[ "$arn" != None ]] || { echo "Execute antes: certificado"; exit 1; }

    config="Comment=Redirecionamentos de $domain,Runtime=cloudfront-js-2.0"
    if etag=$(aws cloudfront describe-function --name "$function" --query ETag 2>/dev/null); then
      etag=$(aws cloudfront update-function --name "$function" --if-match "$etag" --function-config "$config" \
        --function-code "fileb://$here/cloudfront-redirects.js" --query ETag)
    else
      etag=$(aws cloudfront create-function --name "$function" --function-config "$config" \
        --function-code "fileb://$here/cloudfront-redirects.js" --query ETag)
    fi
    # Testa na AWS antes de ativar: um erro na função derrubaria o site.
    echo '{"version":"1.0","context":{"eventType":"viewer-request"},"viewer":{"ip":"192.0.2.1"},"request":{"method":"GET","uri":"/imoveis","querystring":{"utm":{"value":"a"}},"headers":{"host":{"value":"www.teclaparque.com"}},"cookies":{}}}' > "$work/event.json"
    result=$(aws cloudfront test-function --name "$function" --if-match "$etag" --event-object "fileb://$work/event.json" \
      --query 'TestResult.[FunctionErrorMessage,FunctionOutput]')
    [[ "$result" == *"https://$domain/imoveis/?utm=a"* ]] || { echo "A função falhou no teste e não foi ativada: $result"; exit 1; }
    function_arn=$(aws cloudfront publish-function --name "$function" --if-match "$etag" \
      --query FunctionSummary.FunctionMetadata.FunctionARN)

    if [[ "$(distribution Id)" == None ]]; then
      python3 - "$domain" "$origin" "$arn" "$function_arn" > "$work/distribution.json" <<'PY'
import json, sys
domain, origin, certificate, function = sys.argv[1:]
print(json.dumps({
    "CallerReference": domain + "-https",
    "Comment": "Site " + domain,
    "Enabled": True,
    "Aliases": {"Quantity": 2, "Items": [domain, "www." + domain]},
    "DefaultRootObject": "",
    "HttpVersion": "http2and3",
    "IsIPV6Enabled": True,
    # As classes mais baratas não incluem os servidores do Brasil.
    "PriceClass": "PriceClass_All",
    "Origins": {"Quantity": 1, "Items": [{
        "Id": "s3-site", "DomainName": origin,
        "CustomOriginConfig": {"HTTPPort": 80, "HTTPSPort": 443, "OriginProtocolPolicy": "http-only"}}]},
    "DefaultCacheBehavior": {
        "TargetOriginId": "s3-site",
        "ViewerProtocolPolicy": "redirect-to-https",
        "AllowedMethods": {"Quantity": 2, "Items": ["GET", "HEAD"], "CachedMethods": {"Quantity": 2, "Items": ["GET", "HEAD"]}},
        "Compress": True,
        # Política gerenciada CachingOptimized: respeita o Cache-Control do S3.
        "CachePolicyId": "658327ea-f89d-4fab-a63d-7e88639e58f6",
        "FunctionAssociations": {"Quantity": 1, "Items": [{"EventType": "viewer-request", "FunctionARN": function}]}},
    "ViewerCertificate": {"ACMCertificateArn": certificate, "SSLSupportMethod": "sni-only", "MinimumProtocolVersion": "TLSv1.2_2021"},
}))
PY
      aws cloudfront create-distribution --distribution-config "file://$work/distribution.json" --query Distribution.Id
    fi
    echo "Aguardando a distribuição ficar pronta..."
    aws cloudfront wait distribution-deployed --id "$(distribution Id)"
    echo "Pronta: $(distribution DomainName)"
    ;;

  dns)
    target=$(distribution DomainName)
    [[ "$target" != None && "$(distribution Status)" == Deployed ]] || { echo "Execute antes: cloudfront"; exit 1; }
    [[ -f "$HOME/dns-antes-do-https.json" ]] || aws route53 list-resource-record-sets --hosted-zone-id "$(zone)" --output json > "$HOME/dns-antes-do-https.json"
    # Z2FDTNDATAQYW2 é a zona fixa do CloudFront.
    alias_records "$target" Z2FDTNDATAQYW2 UPSERT > "$work/changes.json"
    apply_records "$work/changes.json"
    echo "Domínio apontado para $target"
    ;;

  desfazer)
    target=$(distribution DomainName)
    has_ipv6=$(aws route53 list-resource-record-sets --hosted-zone-id "$(zone)" --query "length(ResourceRecordSets[?Type=='AAAA'])")
    if [[ "$has_ipv6" != 0 ]]; then
      alias_records "$target" Z2FDTNDATAQYW2 DELETE | python3 -c 'import json,sys; d=json.load(sys.stdin); d["Changes"]=[c for c in d["Changes"] if c["Action"]=="DELETE"]; print(json.dumps(d))' > "$work/ipv6.json"
      apply_records "$work/ipv6.json"
    fi
    # Z7KQH4QJS55SO é a zona fixa dos sites S3 em sa-east-1.
    alias_records s3-website-sa-east-1.amazonaws.com Z7KQH4QJS55SO - > "$work/changes.json"
    apply_records "$work/changes.json"
    echo "Domínio de volta ao S3, sem HTTPS."
    ;;

  *) sed -n '2,7p' "$0"; exit 1 ;;
esac
