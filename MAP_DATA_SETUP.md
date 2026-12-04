# Map-data setup

## Source and license

Upstream repository: https://github.com/rolux/gtadb.org

- Landmarks: `map/data/6/landmarks.json`
- Map tiles: `maps/tiles/6/yanis,18/`
- Data and tile license: CC BY 4.0
- Attribution: **GTA VI Landmarks Data (CC BY 4.0) — https://map.gtadb.org** and **GTA VI Map Tiles (CC BY 4.0) — https://map.gtadb.org**, gtadb.org and all contributors.

The upstream README explicitly asks reusers not to fetch live data or media from gtadb.org. Use the Git repository and its history instead.

## Current app integration

The app loads the Yanis 18 raster tiles directly from the upstream GitHub raw repository in this development build. Tile naming is:

```text
maps/tiles/6/yanis,18/{z}/{z},{y},{x}.jpg
```

The map uses the GTADB game-coordinate plane. At zoom 5, one game metre equals one tile pixel; scale changes by powers of two at other zoom levels. The map uses X/Y in the range -16384 to +16384 and places landmark points using their original GTADB coordinates.

The repository's tile ranges for Yanis 18 are:
- z0: x 0–3, y 0–3
- z1: x 1–6, y 1–6
- z2: x 2–12, y 2–12
- z3: x 5–25, y 5–24
- z4: x 10–51, y 10–49
- z5: x 21–103, y 21–99

## Refresh data on a computer

```bash
npm run map:sync
```

The script sparse-checks out the landmark file and tile directory, copies them under `assets/gtadb-source/`, and rebuilds normalized app data and the tile manifest.

## Data integrity

GTADB landmarks describe community-mapped buildings and places. They do not establish hidden loot, weapon pickups, rare vehicle spawns or other game rewards. Keep unconfirmed labels visible. Treat each loot claim as a separate record with an evidence URL, screenshot rights, verification status and last-checked date. Never mark rumors as confirmed.

## Production checklist

Before public release, replace raw GitHub tile delivery with a delivery setup you control and are permitted to use; verify attribution and caching; test all zoom levels and coordinate calibration; check that each data tag is rendered correctly; and test device memory/network behavior.

## Unofficial fan project

This is an unofficial fan-made project, not affiliated with, endorsed by or sponsored by Rockstar Games or Take-Two Interactive. Their intellectual property and trademarks remain theirs.
