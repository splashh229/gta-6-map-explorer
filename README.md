# GTA 6 Map Explorer — v0.4.0

A free Expo / React Native companion app for iPhone and Android, with a Vice City neon-inspired interface.

## Current features

- Interactive Leonida map using GTADB community raster tiles
- 5,629 imported community landmark records with map coordinates
- Pin selection, landmark search, and category filtering
- Landmark detail panel with source status
- Saved and found progress stored locally on the device
- Map pan and zoom controls
- Import scripts for refreshing the GTADB landmark catalogue and generating tile metadata

## Map data and accuracy

The map uses the `yanis,18` tile set from the GTADB repository. Tiles are loaded from the source repository's raw GitHub files, not from the live gtadb.org website. The map uses GTADB's published world-coordinate transform and tile index ranges.

The 5,629 records are community-mapped landmarks, **not** a complete hidden-loot database. The app does not label them as confirmed cash stashes, weapon pickups, rare vehicles, or collectibles. Hidden-loot entries must be separately researched, sourced, and verified in the released game.

## Attribution and fan-project notice

Map tiles and landmark data: **GTA VI Map Tiles and GTA VI Landmarks Data (CC BY 4.0), gtadb.org and all contributors.** Preserve attribution and identify adaptations.

This is an unofficial fan-made project. It is not affiliated with, endorsed by, or sponsored by Rockstar Games or Take-Two Interactive. GTA VI and related intellectual property belong to their respective owners.

## Run locally

1. Install Node.js LTS.
2. Run `npm install`.
3. Run `npx expo start`.
4. Open the project with Expo Go or a development build.

To refresh the source catalogue and tile metadata on a computer with Git and internet access, run `npm run map:sync`.

## Before store release

- Test map loading and gesture handling on physical iOS and Android devices.
- Add a separately verified hidden-loot / collectibles catalogue.
- Add privacy policy, support URL, app icon, store screenshots and store metadata.
- Confirm all third-party assets and data remain licensed for the intended distribution.
- Create signed iOS and Android builds with EAS Build.

This is a working development build, not yet a store-submission-ready app.
