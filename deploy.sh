#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")"

echo "Building site..."
npx @11ty/eleventy

# [VERIFICAR COM HELPDESK CIn] — confirm SMB address/volume name before first deploy.
# See https://helpdesk.cin.ufpe.br/servicos/dados-e-hospedagem/areas-privadas-mac
DEST="/Volumes/[VOLUME-CIn]/public_html"

if [ ! -d "$DEST" ]; then
  echo "Destination not mounted: $DEST"
  echo "Mount the CIn SMB share in Finder first (VPN required if off-campus)."
  exit 1
fi

echo "Deploying to $DEST ..."
rsync -avz --delete _site/ "$DEST/"
echo "Deploy concluído."
