#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="\${TMPDIR:-/tmp}/gtadb-source"
DEST="$ROOT/assets/gtadb-source"
if [ -d "$WORK/.git" ]; then git -C "$WORK" pull --ff-only; else git clone --filter=blob:none --sparse https://github.com/rolux/gtadb.org.git "$WORK"; fi
git -C "$WORK" sparse-checkout set map/data/6 maps/tiles/6/yanis,18 LICENSE-DATA
mkdir -p "$DEST"
rm -rf "$DEST/map-data" "$DEST/map-tiles"
cp -R "$WORK/map/data/6" "$DEST/map-data"
cp -R "$WORK/maps/tiles/6/yanis,18" "$DEST/map-tiles/yanis,18"
cp "$WORK/LICENSE-DATA" "$DEST/LICENSE-DATA"
node "$ROOT/scripts/build-landmarks.js"
node "$ROOT/scripts/build-tile-manifest.js"
echo "GTADB Yanis 18 tiles and landmark data synced from the upstream Git repository."
