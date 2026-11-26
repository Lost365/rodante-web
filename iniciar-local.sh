#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
echo "[Backline Rodante] Construyendo modo revisión (dist-dev)..."
node scripts/build.mjs --dev
(sleep 1 && (xdg-open "http://localhost:8080" 2>/dev/null || true)) &
if command -v python3 >/dev/null 2>&1; then
  echo "Sirviendo dist-dev en http://localhost:8080 con Python 3..."
  python3 -m http.server 8080 --directory dist-dev
else
  echo "Sirviendo dist-dev en http://localhost:8080 con npx serve..."
  npx --yes serve dist-dev -l 8080
fi
