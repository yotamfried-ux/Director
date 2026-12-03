#!/usr/bin/env bash
# Usage: scripts/encode-reel.sh <raw.mp4> <music.mp3> <music_offset_sec> <out.mp4> [fps=30]
# Same spec as encode-whatsapp.sh (H.264 Main L4.0 yuv420p, AAC-LC 44.1k, faststart, -17 LUFS, fade in 0.6 s / out 2.2 s)
# but the music starts at an offset, so several reels of one day do not share the same opening bars.
set -euo pipefail
raw="$1"; music="$2"; off="$3"; out="$4"; fps="${5:-30}"
frames=$(ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of default=nw=1:nk=1 "$raw" | head -1)
T=$(python3 -c "print(round($frames/$fps,2))")
tmp="$(mktemp -d)"
ffmpeg -y -loglevel error -ss "$off" -t "$T" -i "$music" \
  -af "afade=t=in:d=0.6,afade=t=out:st=$(python3 -c "print(round($T-2.2,2))"):d=2.2,loudnorm=I=-17:TP=-1.5:LRA=9" -ar 44100 -ac 2 "$tmp/a.wav"
ffmpeg -y -loglevel error -i "$raw" -i "$tmp/a.wav" -map 0:v:0 -map 1:a:0 \
  -c:v libx264 -profile:v main -level 4.0 -pix_fmt yuv420p -preset medium -crf 23 -r "$fps" \
  -c:a aac -b:a 128k -ar 44100 -ac 2 -movflags +faststart -shortest "$out"
ffprobe -v error -show_entries stream=codec_name,profile,level,width,height:format=duration,size -of compact "$out"
