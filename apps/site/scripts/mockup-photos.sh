#!/usr/bin/env bash
# Génère les photos de la maquette de la landing (spec 2026-12-21-maquette-vraies-photos) :
# AVIF et WebP, en sRGB et sans aucune métadonnée (ni EXIF, ni GPS, ni profil). Les
# fichiers générés sont commités, pas les sources.
#
#   bash apps/site/scripts/mockup-photos.sh <dossier des sources> [dossier de sortie]
#
# Le dossier des sources contient 1.jpg à 4.jpg, dans l'ordre de la galerie (1 : photo
# principale). Sortie par défaut : apps/site/public/mockup/.
#   photo-1-<largeur>.{avif,webp}  photo principale en 3:2 (recadrée au centre), 4 largeurs
#   photo-<n>-thumb-<84|168>.{avif,webp}  vignettes 84 × 58 en 1x et 2x (recadrage sur le sujet)
# Il faut libvips 8.15 ou plus récent avec AVIF (par exemple :
# `nix --extra-experimental-features 'nix-command flakes' shell nixpkgs#vips`).
set -euo pipefail

SRC=${1:?usage: mockup-photos.sh <dossier des sources> [dossier de sortie]}
OUT=${2:-"$(cd "$(dirname "$0")/.." && pwd)/public/mockup"}
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"
rm -f "$OUT"/*.avif "$OUT"/*.webp

AVIF="[Q=52,effort=9,bitdepth=8,keep=none]"
WEBP="[Q=78,effort=6,smart-subsample=true,keep=none]"

# encode <image .v> <base> : écrit <base>.avif et <base>.webp en sRGB.
encode() {
	vips colourspace "$1" "$TMP/srgb.v" srgb
	vips copy "$TMP/srgb.v" "$2.avif$AVIF"
	vips copy "$TMP/srgb.v" "$2.webp$WEBP"
}

# Photo principale : 3:2, quatre largeurs (le profil couleur éventuel est appliqué).
for width in 480 720 960 1200; do
	vips thumbnail "$SRC/1.jpg" "$TMP/main.v" "$width" \
		--height $((width * 2 / 3)) --crop centre --export-profile srgb
	encode "$TMP/main.v" "$OUT/photo-1-$width"
done

# Vignettes : 84 × 58 et 168 × 116, recadrées sur le sujet.
for n in 1 2 3 4; do
	for scale in 1 2; do
		vips thumbnail "$SRC/$n.jpg" "$TMP/thumb.v" $((84 * scale)) \
			--height $((58 * scale)) --crop attention --export-profile srgb
		encode "$TMP/thumb.v" "$OUT/photo-$n-thumb-$((84 * scale))"
	done
done

ls -l "$OUT"
