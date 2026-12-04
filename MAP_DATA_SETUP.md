# Map data setup and attribution

## Source selected

- Repository: https://github.com/rolux/gtadb.org
- Landmark data: `map/data/6/landmarks.json`
- Community map tiles: `maps/tiles/6/yanis,18/`
- Licence: CC BY 4.0 for landmark data and map tiles
- Required credit: **GTA VI Landmarks Data (CC BY 4.0) — https://map.gtadb.org; gtadb.org and all contributors** and **GTA VI Map Tiles (CC BY 4.0) — https://map.gtadb.org; gtadb.org and all contributors**

GTADB explicitly asks reusers not to fetch live data or media from its website. This project uses Git sparse-checkout and Git updates from the source repository instead. See `LICENSE-DATA`.

## Current imported data

The repository currently contains a normalized snapshot of **5,629 landmark records with usable game-map coordinates**. The upstream JSON has additional records without usable coordinates. Original record IDs, game X/Y coordinates, type tags and uncertainty tags are retained.

The app labels records as community mapped, not independently verified. Entries marked unconfirmed remain labelled unconfirmed. A tag such as demolished or closed is shown as a condition, not silently treated as a verified current gameplay fact.

## Refresh source files

From the project root on a computer with Git and Node.js installed:

```bash
npm run map:sync
```

This clones or updates the upstream repository with sparse-checkout, copies the GTADB landmark file and Yanis 18 tiles, then rebuilds the app's normalized data and tile manifest.

To rebuild after the source has already been synced:

```bash
npm run map:build
```

The importer writes:
- `assets/gtadb-landmarks.json`
- `assets/gtadb-tile-manifest.json`

## Coordinate and tile layout

GTADB game coordinates use X and Y game metres with an origin at the centre of a 32,768 × 32,768 map area (approximately -16,384 to +16,384 on each axis). Yanis 18 uses 256 × 256 JPEG tiles at zoom levels 0 through 5. At native zoom 5, the map scale is 1 pixel per game metre.

Upstream tile filenames follow this order:

```text
maps/tiles/6/yanis,18/{z}/{z},{y},{x}.jpg
```

The app converts a landmark `(x, y)` to Leaflet map coordinates `[y, x]`, applies the GTADB origin and zoom scale, and requests the matching tile. The renderer uses the source's Yanis 18 community reconstruction; it is not an official Rockstar map.

## Tile hosting note

For development, the app requests tile images from the upstream GitHub raw repository. It does not scrape `gtadb.org` live endpoints. Before a public launch, move the tile files to an owned CDN or bundle a permitted tile package. Do not treat GitHub raw as a production tile CDN.

## Hidden loot and collectibles

GTADB is a landmark dataset, not a complete hidden-loot or collectible database. Add loot, rare vehicles, weapons or collectibles only when supported by reliable gameplay evidence. Each such record should include:
- category and exact in-game coordinates
- concise location instructions
- source/evidence link and screenshot usage rights
- verification state (verified, unconfirmed, or disputed)
- date last checked

Do not convert an ordinary landmark into a loot claim. Do not label community guesses as confirmed.

## Fan-project disclaimer

This is an unofficial fan-made companion project and is not affiliated with, endorsed by, or sponsored by Rockstar Games or Take-Two Interactive. GTA and related marks belong to their respective owners.
