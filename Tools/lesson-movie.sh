#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
export NODE_PATH="$PWD/.build/node_modules${NODE_PATH:+:$NODE_PATH}"
mkdir -p .build Release
dir=$(mktemp -d .build/lesson.XXXXXX)
node Tools/lesson-demo.cjs "$dir"
node Tools/score-movie.cjs "$dir"
video=Release/喵牌派对-新手教学.mp4
ffmpeg -nostdin -loglevel error -y -framerate 30 -i "$dir/%04d.jpg" -f s16le -ar 24000 -ac 1 -i "$dir/song.pcm" -vf "scale=720:1404:flags=lanczos,pad=720:1440:0:18:color=0x15122e,setsar=1" -c:v libx264 -pix_fmt yuv420p -crf 19 -preset fast -c:a aac -ar 48000 -b:a 128k -movflags +faststart "$video"
ffprobe -v error -show_entries stream=codec_name,width,height,duration -of compact "$video"
echo "$dir"
