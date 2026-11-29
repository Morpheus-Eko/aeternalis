#!/usr/bin/env bash
set -euo pipefail
REPO_URL="https://github.com/Morpheus-Eko/aeternalis.git"
ZIP="${1:-Aeternalis_Codex_384_Assets_Transparentes.zip}"
[[ -f "$ZIP" ]] || { echo "No encuentro $ZIP" >&2; exit 1; }
for cmd in git unzip; do command -v "$cmd" >/dev/null || { echo "Falta $cmd" >&2; exit 1; }; done
TEMP="$(mktemp -d)"
trap 'rm -rf "$TEMP"' EXIT
unzip -q "$ZIP" -d "$TEMP/unpacked"
COUNT="$(find "$TEMP/unpacked/archivo_anterior" "$TEMP/unpacked/recortes_nuevos" -type f -name '*.png' | wc -l | tr -d ' ')"
[[ "$COUNT" -eq 384 ]] || { echo "Se esperaban 384 PNG y hay $COUNT" >&2; exit 1; }
git clone --depth 1 "$REPO_URL" "$TEMP/repo"
mkdir -p "$TEMP/repo/assets/codex"
cp -R "$TEMP/unpacked/archivo_anterior" "$TEMP/repo/assets/codex/"
cp -R "$TEMP/unpacked/recortes_nuevos" "$TEMP/repo/assets/codex/"
cp "$TEMP/unpacked/CATALOGO.json" "$TEMP/repo/assets/codex/CATALOGO.json"
cp "$TEMP/unpacked/MANIFIESTO_SEGMENTACION.json" "$TEMP/repo/assets/codex/MANIFIESTO_SEGMENTACION.json"
cd "$TEMP/repo"
git add assets/codex
if git diff --cached --quiet; then echo "Los archivos ya están publicados"; exit 0; fi
git commit -m "Códice: publicar 384 PNG individuales por temática"
git push origin HEAD:main
echo "Publicados en https://github.com/Morpheus-Eko/aeternalis/tree/main/assets/codex"
