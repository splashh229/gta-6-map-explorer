# GTA 6 Map Explorer — map-data integration

## Selected source

- Repository: https://github.com/rolux/gtadb.org
- Landmark data: `map/data/6/landmarks.json`
- Community raster tiles: `maps/tiles/6/yanis,*`
- Attribution: **GTA VI Map Tiles (CC BY 4.0) and GTA VI Landmarks Data (CC BY 4.0), gtadb.org and all contributors.**

The upstream README explicitly asks reusers not to scrape its live website. The sync workflow uses Git sparse-checkout and `git pull` instead. Source code is MIT; map data and tiles are CC BY 4.0.

## Import the source data

From the project root:

```bash
npm run map:sync
```

This downloads the source repository, copies the landmark JSON and latest available `yanis,*` tile set into `assets/gtadb-source/`, then creates:

- `assets/gtadb-landmarks.json` — normalized community landmark catalogue
- `assets/gtadb-tile-manifest.json` — tile-set name, zoom levels, file counts and x/y extents

If you already synced the upstream source and only need to regenerate the app data:

```bash
npm run map:build
```

## Landmark record handling

The importer preserves stable GTADB IDs, game-map coordinates, tags and the source's community status. It does not turn landmarks into hidden-loot claims. The current GTADB catalogue is a landmark dataset, not a complete database of cash stashes, weapon pickups, rare vehicles or other loot.

Each app record includes:

- stable source ID
- display name and district/area
- source game-map X/Y coordinates
- source tags
- a community-mapped or unconfirmed label
- CC BY 4.0 attribution

The app must keep `unconfirmed`, `may-not-exist` and similar tags visible. Do not call a record verified unless it has been checked in the released game.

## Tile layout discovered in the repository

The selected source stores tiles as:

```text
maps/tiles/6/yanis,<version>/<z>/<z>,<x>,<y>.jpg
```

The importer records the exact available zoom levels and tile index extents. The app's current map canvas is still an explicitly labelled interaction preview; it is not yet a true geographic rendering of those tiles. The next engineering step is the native tile renderer and a coordinate-calibration check against known landmarks before exact pins are drawn.

## Hidden-loot data is a separate dataset

The GTADB landmark catalogue does not establish every hidden-loot location. Add loot only from reliable, attributable gameplay evidence and store its own category, coordinates, evidence link, screenshot rights, last-checked date and verification state. Rumors and hypotheses must never appear as confirmed loot.

## Licensing and fan-project disclaimer

Retain the attribution: **GTA VI Map Tiles (CC BY 4.0) and GTA VI Landmarks Data (CC BY 4.0), gtadb.org and all contributors.** Identify adaptations. CC BY 4.0 does not grant rights to Rockstar's trademarks, game assets, screenshots or promotional artwork. This is an unofficial fan-made project and is not affiliated with, endorsed by or sponsored by Rockstar Games or Take-Two Interactive.
