# Map data and tile integration

## Selected community source

- Repository: https://github.com/rolux/gtadb.org
- GTA VI landmark data: `map/data/6/landmarks.json`
- GTA VI tile set used by this app: `maps/tiles/6/yanis,18/`
- Attribution: **GTA VI Map Tiles and GTA VI Landmarks Data (CC BY 4.0), gtadb.org and all contributors.**

The upstream project asks reusers not to fetch live data or media from gtadb.org; it recommends pulling updates from Git. The sync script follows that instruction and imports the Git repository.

## Actual map coordinate system

The upstream map implementation defines a 32,768 × 32,768 world map with its origin offset at (16,384, 16,384). For zoom level z:

- pixels per world unit = `2^(z - 5)`
- tile X = `floor((worldX + 16384) * pixelsPerWorldUnit / 256)`
- tile Y = `floor((16384 - worldY) * pixelsPerWorldUnit / 256)`
- tile file name = `{z},{y},{x}.jpg`

The React Native map uses these formulas and the published tile ranges for the `yanis,18` tile set. Tile images are loaded from raw GitHub file URLs; they are not downloaded from gtadb.org's live map service.

## Landmark data

The current import contains 5,629 usable community landmark records. Each record retains its stable ID, name, area, in-game world X/Y coordinates, tags and community verification status. The app draws pins from those actual coordinates.

Community-mapped does not mean independently verified in the released game. Records tagged as unconfirmed remain labelled unconfirmed. The catalogue is not a hidden-loot database.

## Refresh

On a computer with Git and internet access:

```bash
npm run map:sync
```

The sync script pulls the upstream Git repository using sparse checkout, copies the landmark JSON and `yanis,18` tiles, then rebuilds the chunked app catalogue and tile manifest.

## Hidden-loot data is separate

Add loot only from reliable, attributable gameplay evidence. Each entry should include category, in-game coordinates, evidence/source URL, screenshot rights, last-checked date and verification state. Rumors and hypotheses must never appear as confirmed loot.

## Licensing

Retain the attribution: **GTA VI Map Tiles and GTA VI Landmarks Data (CC BY 4.0), gtadb.org and all contributors.** Identify adaptations. CC BY 4.0 does not grant rights to Rockstar trademarks, game assets, screenshots or promotional artwork.
