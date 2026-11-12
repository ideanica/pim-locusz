#!/usr/bin/env bash
# usage: bash shot.sh [url-suffix]
set -e
OUT="$TEMP/opencode/locus_shot.png"
rm -f "$OUT"
"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars \
  --user-data-dir="$TEMP/cr-prof-shot" --force-device-scale-factor=2 --window-size=500,1100 \
  --virtual-time-budget=6000 --screenshot="$OUT" "http://localhost:5174/?v=$(date +%s)" >/dev/null 2>&1
cp "$OUT" ./shot_raw.png
python - <<'PY'
from PIL import Image
im = Image.open('shot_raw.png')
im.crop((75, 0, 925, 1852)).save('shot.png')
print(Image.open('shot.png').size)
PY
