#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="${TMPDIR:-/tmp}/gtadb-source"
DEST="$ROOT/assets/gtadb-source"
if [ -d "$WORK/.git" ]; then
  git -C "$WORK" pull --ff-only
else
  git clone --filter=blob:none --sparse https://github.com/rolux/gtadb.org.git "$WORK"
fi
git -C "$WORK" sparse-checkout set map/data/6 maps/tiles/6
mkdir -p "$DEST" "$DEST/map-tiles"
rm -rf "$DEST/map-data" "$DEST/map-tiles"
cp -R "$WORK/map/data/6" "$DEST/map-data"
TILE_SOURCE="$(find "$WORK/maps/tiles/6" -mindepth 1 -maxdepth 1 -type d -name 'yanis,*' | sort -V | tail -n 1)"
if [ -z "$TILE_SOURCE" ]; then
  echo "No Yanis tile set found under maps/tiles/6" >&2
  exit 1
fi
cp -R "$TILE_SOURCE" "$DEST/map-tiles/"
cp "$WORK/LICENSE-DATA" "$DEST/LICENSE-DATA" 2>/dev/null || true
cat > "$DEST/SOURCE.txt" <<'TXT'
Source repository: https://github.com/rolux/gtadb.org
Attribution: GTA VI Map Tiles (CC BY 4.0) and GTA VI Landmarks Data (CC BY 4.0), gtadb.org and all contributors.
Source code is MIT-licensed; map data and tiles are CC BY 4.0. Preserve attribution and identify adaptations.
The underlying GTA VI intellectual property belongs to Rockstar Games / Take-Two Interactive. This is an unofficial fan-made project.
TXT
node "$ROOT/scripts/build-landmarks.js"
node "$ROOT/scripts/build-tile-manifest.js"
echo "GTADB data and tile metadata synced."
echo "Tile imagery is imported locally; do not scrape gtadb.org's live map/media endpoints."
