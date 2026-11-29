#!/usr/bin/env bash
# Maintainer-only: regenerate checked-in launcher derivatives from the deployed PWA icon.
# Native builds use the generated files, so runners need neither ImageMagick nor this script.
set -euo pipefail
cd "$(dirname "$0")/.."
source=icons/icon-512.png
dest=scripts/native-branding
expected=d6475ed0761a0cf3dd282dbaa7d8b1abd53e1bd33ed3ff553795764cade9d31e
test "$(magick identify -format '%wx%h' "$source")" = 512x512
test "$(openssl dgst -sha256 "$source" | awk '{print $NF}')" = "$expected"
mkdir -p "$dest"
export MAGICK_THREAD_LIMIT=1
for spec in mdpi:48:108 hdpi:72:162 xhdpi:96:216 xxhdpi:144:324 xxxhdpi:192:432; do
  IFS=: read -r density legacy adaptive <<< "$spec"
  magick "$source" -filter Lanczos -resize "${legacy}x${legacy}" -alpha off \
    -strip -define png:color-type=2 "$dest/android-$density.png"
  # The launcher crops the 108dp layer. Place the original inside the central
  # 66dp safe circle (original has a 46px border) and blend its original charcoal edge into the canvas.
  safe=$((adaptive * 55 / 108))
  magick "$source" -filter Lanczos -resize "${safe}x${safe}" -background '#101418' -gravity center \
    -extent "${adaptive}x${adaptive}" -alpha off -strip -define png:color-type=2 "$dest/android-$density-adaptive.png"
done
magick "$source" -filter Lanczos -resize 1024x1024 -alpha off -strip \
  -define png:color-type=2 "$dest/ios-appicon-1024.png"
(cd "$dest"; openssl dgst -sha256 *.png | sed -E 's/^SHA2?-256\(([^)]+)\)= (.+)$/\2  \1/' > SHA256SUMS)
