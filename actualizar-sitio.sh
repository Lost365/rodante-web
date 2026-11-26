#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
echo "[Backline Rodante] Generando sitio de producción en dist/..."
node scripts/build.mjs
echo "Verificando dist/..."
node scripts/verificar.mjs
echo "Listo. Carpeta dist/ lista para subir a hosting estático."
