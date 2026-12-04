# GTA 6 Map Explorer — v0.4.0

Free Expo / React Native companion app for iOS and Android, with a Vice City neon-inspired interface.

## Current features
- Actual Yanis 18 community map tiles rendered in an interactive, pannable and zoomable map
- 5,629 imported GTADB community landmark points with original game-map coordinates
- Landmark search, category filters, detail popups, and map focus
- Saved and found progress stored locally on the device
- GTADB source-sync and data-normalization scripts

## Run locally
1. Install Node.js LTS and Git.
2. Run `npm install`.
3. Run `npm run map:sync` to refresh GTADB data and tile files.
4. Run `npx expo start`.
5. Open with Expo Go on a test phone or a simulator.

## Map source and coordinate system
The app uses GTADB's `map/data/6/landmarks.json` and Yanis 18 raster tiles at `maps/tiles/6/yanis,18`. The map uses GTADB game coordinates (X/Y in metres, approximately -16384 to +16384), with the upstream tile naming convention `{z}/{z},{y},{x}.jpg`. The renderer uses the upstream 0–5 zoom levels and coordinate origin.

The landmark list is community contributed. “Community mapped” is not the same as independently verified in released gameplay. Records tagged unconfirmed remain labelled unconfirmed. This catalogue is not a verified hidden-loot database; do not label ordinary landmarks as loot or invent pickup locations.

## Tile delivery
For this development build, tiles are requested from the upstream GitHub raw repository, not scraped from gtadb.org's live website. This is suitable for testing only. Before public release, arrange an owned CDN or a permitted bundled tile package so the app does not rely on GitHub raw as a production tile host.

## Attribution and licence
- GTA VI Landmarks Data (CC BY 4.0) — https://map.gtadb.org
- GTA VI Map Tiles (CC BY 4.0) — https://map.gtadb.org
- Attribution: gtadb.org and all contributors.
- The app adapts and reformats landmark records; the tile images are displayed without modification.
- Full licence text: `LICENSE-DATA` and https://creativecommons.org/licenses/by/4.0/

The GTADB repository states MIT for its code and CC BY 4.0 for map data and tiles. It asks reusers to use Git updates rather than fetch live data/media from gtadb.org.

## Disclaimer
Unofficial fan-made project. Not affiliated with, endorsed by, or sponsored by Rockstar Games or Take-Two Interactive. Grand Theft Auto and related marks belong to their respective owners.

## Before store release
- Replace GitHub raw tile hosting with an owned, reliable CDN or bundled assets.
- Add a separate evidence-backed hidden-loot/collectibles dataset with source links, verification states and last-checked dates.
- Add privacy policy, support contact, app icon, store metadata, crash handling and signed iOS/Android builds.
- Test map performance and coordinate alignment on physical devices.
