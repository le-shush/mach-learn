#!/bin/sh
# Assemble the copy of the app that is published as a page inside Claude.
#   sh tools/claude_copy.sh /tmp/claude-copy        (run from the repo root)
# Same code. Two differences: fonts and the chart library come from allowed CDNs (the same
# versions as in fonts/ and vendor/), and the installable-app links are left out.
set -e
OUT="${1:?usage: sh tools/claude_copy.sh <output folder>}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
rm -rf "$OUT" && mkdir -p "$OUT/css"
cp -r "$ROOT/js" "$OUT/js" && cp "$ROOT/css/app.css" "$OUT/css/"
ROOT="$ROOT" OUT="$OUT" python3 - <<'PY'
import os, re
s = open(os.path.join(os.environ['ROOT'], 'index.html'), encoding='utf-8').read()
swaps = [
    ('<link rel="stylesheet" href="css/fonts.css">',
     '<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400&family=JetBrains+Mono:wght@400;600;700&family=Press+Start+2P&display=swap" rel="stylesheet">'),
    ('<script src="vendor/echarts.min.js"></script>',
     '<script src="https://cdnjs.cloudflare.com/ajax/libs/echarts/5.5.0/echarts.min.js"></script>'),
]
for a, b in swaps:
    assert a in s, 'index.html changed: ' + a
    s = s.replace(a, b)
s = re.sub(r'<link rel="(manifest|apple-touch-icon|icon)"[^>]*>\n', '', s)
open(os.path.join(os.environ['OUT'], 'index.html'), 'w', encoding='utf-8').write(s)
PY
find "$OUT" -type f | sort
