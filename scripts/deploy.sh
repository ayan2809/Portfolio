#!/usr/bin/env bash
# Build and deploy the site to S3 + CloudFront.
#   npm run deploy               # build, upload, invalidate, wait
#   SKIP_BUILD=1 npm run deploy  # upload the existing dist/
set -euo pipefail

BUCKET="${BUCKET:-ayan-portfolio-2025}"
DISTRIBUTION_ID="${DISTRIBUTION_ID:-E3JC2YI40HK2O1}"
SITE_URL="${SITE_URL:-https://d1j3ndwdltz090.cloudfront.net}"

cd "$(dirname "$0")/.."

if [[ -z "${SKIP_BUILD:-}" ]]; then
  npm run build
fi

[[ -f dist/index.html ]] || { echo "dist/index.html missing; build first" >&2; exit 1; }

# Privacy guard: the phone number must never ship. It is read from the vault at deploy time,
# so the number itself is never written into this (public) repository.
VAULT_DB="${VAULT_DB:-../Resume-as-code/vault.db}"
[[ -f "$VAULT_DB" ]] || { echo "Vault not found at $VAULT_DB (needed for the phone-number guard). Set VAULT_DB." >&2; exit 1; }
PHONE_DIGITS=$(sqlite3 -readonly "$VAULT_DB" "SELECT phone FROM profile LIMIT 1" | tr -cd '0-9' | tail -c 10)
if [[ ${#PHONE_DIGITS} -ge 8 ]] && grep -rqs "$PHONE_DIGITS" dist; then
  echo "Refusing to deploy: phone number found in dist/" >&2
  exit 1
fi

echo "→ Uploading hashed assets (immutable)"
aws s3 sync dist/assets "s3://$BUCKET/assets" \
  --cache-control "public, max-age=31536000, immutable" --only-show-errors

echo "→ Uploading media and badges (1 day)"
aws s3 cp dist/ "s3://$BUCKET/" --recursive --exclude "*" --include "*.webp" \
  --content-type "image/webp" --cache-control "public, max-age=86400" --only-show-errors
aws s3 cp dist/ "s3://$BUCKET/" --recursive --exclude "*" \
  --include "favicon.svg" --include "og-image.png" --include "robots.txt" \
  --cache-control "public, max-age=86400" --only-show-errors

echo "→ Uploading resume and contact card (always revalidate)"
aws s3 cp dist/ "s3://$BUCKET/" --recursive --exclude "*" --include "*.pdf" \
  --content-type "application/pdf" --cache-control "no-cache" --only-show-errors
aws s3 cp dist/ "s3://$BUCKET/" --recursive --exclude "*" --include "*.vcf" \
  --content-type "text/vcard; charset=utf-8" --content-disposition 'attachment; filename="ayan-sadhukhan.vcf"' \
  --cache-control "no-cache" --only-show-errors

echo "→ Uploading HTML pages (always revalidate)"
aws s3 cp dist/ "s3://$BUCKET/" --recursive --exclude "*" --include "*.html" \
  --content-type "text/html; charset=utf-8" --cache-control "no-cache" --only-show-errors

echo "→ Removing files that are no longer in the build"
aws s3 sync dist "s3://$BUCKET" --delete --only-show-errors

echo "→ Invalidating CloudFront ($DISTRIBUTION_ID)"
INVALIDATION_ID=$(aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" \
  --paths "/*" --query 'Invalidation.Id' --output text)
aws cloudfront wait invalidation-completed --distribution-id "$DISTRIBUTION_ID" --id "$INVALIDATION_ID"

STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$SITE_URL/")
echo "✓ Deployed: $SITE_URL (HTTP $STATUS, invalidation $INVALIDATION_ID)"
[[ "$STATUS" == "200" ]]
