# GTA 6 Map Explorer

A free Expo / React Native companion app for iPhone and Android with a Vice City neon-inspired interface.

## Current build

- Interactive Leonida map powered by the **Yanis 18** community tile set
- 5,629 community-mapped landmarks imported from GTADB
- Search by landmark, area, category or source ID
- Category filters and tappable map pins
- Location detail cards, saved places and found-place progress
- A separate 17-entry hidden-loot and secrets checklist, with source links, accuracy labels and local found tracking
- Local progress saved on the device with AsyncStorage
- Import scripts and source attribution documentation

## Map and landmark sources

The app uses the public Git repository at https://github.com/rolux/gtadb.org:

- Landmark catalogue: `map/data/6/landmarks.json`
- Map tiles: `maps/tiles/6/yanis,18/`
- Preferred attribution: **GTA VI Landmarks Data (CC BY 4.0) — https://map.gtadb.org** and **GTA VI Map Tiles (CC BY 4.0) — https://map.gtadb.org**, gtadb.org and all contributors.

The upstream project asks reusers not to fetch live data or media from gtadb.org. This app reads the Git repository's raw tile files for development and the sync script uses Git sparse-checkout / pull. Before public launch, move tile delivery to an owned CDN or a permitted bundled package.

The landmarks are community-mapped points of interest, not a confirmed hidden-loot database. The app preserves community/unconfirmed status and does not claim that a mapped building is a loot pickup. The Loot screen currently contains 17 community-reported entries with source links. They are not independently verified in-game, and entries without exact coordinates are intentionally not placed as map pins.

## Run locally

1. Install Node.js LTS on a Mac or PC.
2. Run `npm install`.
3. Run `npx expo start`.
4. Scan the QR code with Expo Go or run on an iOS/Android simulator.

To refresh the community dataset and tiles on a computer with Git and internet access:

```bash
npm run map:sync
```

## Create installable preview builds

The repository includes EAS Build profiles. On a Mac or PC with Node.js:

```bash
npx eas-cli login
npx eas-cli build --platform android --profile preview
npx eas-cli build --platform ios --profile preview
```

The Android preview profile produces an installable APK. The iPhone preview uses internal distribution and requires an Apple Developer account and device provisioning. To build an iOS Simulator version instead:

```bash
npx eas-cli build --platform ios --profile simulator
```

These are build instructions; no signed installable package has been published yet.

## Next release work

- Replace development raw-GitHub tile delivery with a production tile CDN / approved bundled asset workflow.
- Add evidence-backed hidden loot, collectibles, weapons, rare vehicles and easter eggs as separate datasets.
- Add location photos only where reuse rights are clear.
- Add privacy policy, support URL, app icon, app-store screenshots and final bundle identifiers.
- Test performance and offline behavior on real iPhone and Android devices, then create signed builds with EAS Build.

## Fan-project notice

Unofficial fan-made companion. Not affiliated with, endorsed by, or sponsored by Rockstar Games or Take-Two Interactive. Grand Theft Auto and related marks belong to their respective owners.
