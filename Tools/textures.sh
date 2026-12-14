#!/bin/bash
# Encode the original illustrations at the exact atlas sizes used by the game.
set -euo pipefail
cd "$(dirname "$0")/.."
out=${1:-Douyin/assets}
mkdir -p "$out"
function pack_texture() {
  ffmpeg -v error -nostdin -i "Art/$1.png" -vf "scale=$2:flags=lanczos" -frames:v 1 -c:v ppm -f image2pipe - |
    cjpeg -optimize -quality "$3" -sample 2x2 -outfile "$out/$1.jpg"
}
pack_texture cover 800:1000 87
pack_texture cats 1448:1086 88
pack_texture roof 1440:554 85
pack_texture encore 1429:1100 85
