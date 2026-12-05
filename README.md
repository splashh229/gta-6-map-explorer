# GTA 6 Map Explorer — v0.4.0

A free Expo / React Native companion app for iPhone and Android, with a Vice City neon-inspired interface.

## Current features

- Interactive Leonida map using GTADB community raster tiles
- 5,629 imported community landmark records with map coordinates
- Pin selection, landmark search, and category filtering
- Landmark detail panel with source status and GTA map coordinates
- Separate filters for named community places and unidentified community pins
- Separate community-reported loot and discovery reports with source links and accuracy notes
- Saved and found progress stored locally on the device
- Map pan and zoom controls
- Import scripts for refreshing the GTADB landmark catalogue and generating tile metadata

## Map data and accuracy

The map uses the `yanis,18` tile set from the GTADB repository. Tiles are loaded from the source repository's raw GitHub files, not from the live gtadb.org website. The map uses GTADB's published world-coordinate transform and tile index ranges.

The 5,629 records are community-mapped landmarks, **not** a complete hidden-loot database. Generic records such as “Mapped landmark L123” are classified as unidentified pins; named records remain identified as community-supplied names, not independently verified in-game facts. The app keeps the two groups filterable and does not invent names for unidentified pins.

The separate `assets/loot.json` catalogue contains community-reported loot and discovery leads. These reports are not independently verified, and entries without exact in-game coordinates are shown as text reports rather than map pins. Do not treat them as confirmed rewards or exact locations.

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
