# GTA 6 Map Explorer — v0.3.0

A free Expo / React Native companion-app project for iOS and Android, with a Vice City neon-inspired interface.

## Included

- Map, Discoveries and Progress screens
- Search and category filtering
- Local saved/found progress using AsyncStorage
- GTADB landmark-data normalizer and tile-manifest builder
- Reproducible source import using Git sparse-checkout
- CC BY 4.0 attribution and verification-state handling

## Important status

The current app canvas is still an illustrative interaction preview, not the actual in-game map. The GTADB source has been selected and the import pipeline is implemented, but the map tiles and landmark JSON have **not** been downloaded into this project because this build environment cannot reach GitHub. The app therefore ships with an empty landmark catalogue and no fake loot pins.

Run `npm run map:sync` on a computer with Git and internet access to import the community landmark catalogue and map tiles. See `MAP_DATA_SETUP.md` for source format, licensing, and the remaining tile-renderer work.

GTADB's landmark catalogue is not a complete hidden-loot database. Loot locations must be separately researched and verified in-game; unconfirmed reports must be labelled as such.

## Run locally

1. Install Node.js LTS.
2. Run `npm install`.
3. Run `npm run map:sync` to import the open-licensed community source data.
4. Run `npx expo start`.
5. Open with Expo Go on a test phone or an iOS/Android simulator.

## Before store release

- Implement and test the real tile renderer and calibrate game coordinates against map tiles.
- Curate a separate, evidence-backed hidden-loot dataset.
- Add moderation for community submissions, privacy policy, support URL, app icon and store metadata.
- Test on physical devices and create signed iOS/Android builds with EAS Build.

This is a development starter, not a production-ready App Store or Google Play release.
