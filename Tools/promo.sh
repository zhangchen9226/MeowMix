#!/bin/bash
set -eo pipefail
cd "$(dirname "$0")/.."
export NODE_PATH="$PWD/.build/node_modules${NODE_PATH:+:$NODE_PATH}"
dir=.build/promo
mkdir -p "$dir" Release/居中版
if [ "$1" != "audio" ]; then
  node Tools/promo.cjs
  node Tools/promo.cjs --frames | ffmpeg -hide_banner -loglevel error -y -f image2pipe -framerate 30 -c:v mjpeg -i - -an -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,setsar=1" -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:v libx264 -crf 16 -preset fast -profile:v high -level 4.1 -g 60 -maxrate 14M -bufsize 28M "$dir/picture.mp4"
fi
if [ "$1" = "video" ]; then exit 0; fi
node Tools/promo-music.cjs
out='Release/居中版/喵牌派对-这对9你拆吗.mp4'
ffmpeg -nostdin -loglevel error -y -i "$dir/picture.mp4" -f s16le -ar 48000 -ac 2 -i "$dir/song.pcm" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -af 'loudnorm=I=-14:TP=-1.6:LRA=8' -movflags +faststart "$out"
ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames,channels -of compact "$out"
