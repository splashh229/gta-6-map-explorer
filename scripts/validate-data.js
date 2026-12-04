#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const landmarks = JSON.parse(fs.readFileSync(path.join(root, 'assets/gtadb-landmarks.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'assets/gtadb-tile-manifest.json'), 'utf8'));
const loot = JSON.parse(fs.readFileSync(path.join(root, 'assets/loot.json'), 'utf8'));
const app = fs.readFileSync(path.join(root, 'App.js'), 'utf8');
const errors = [];
if (!Array.isArray(landmarks) || landmarks.length < 5000) errors.push('Expected at least 5,000 imported community landmarks.');
const ids = new Set();
for (const item of landmarks) {
  if (!item.id || ids.has(item.id)) errors.push('Missing or duplicate landmark id: ' + item.id);
  ids.add(item.id);
  if (!Number.isFinite(item.x) || !Number.isFinite(item.y)) errors.push('Invalid coordinates: ' + item.id);
  if (Math.abs(item.x) > 16384 || Math.abs(item.y) > 16384) errors.push('Out-of-range coordinates: ' + item.id);
  if (!item.verification || !item.source || !Array.isArray(item.tags)) errors.push('Missing provenance/status fields: ' + item.id);
}
if (!manifest.ready || manifest.tileSet !== 'yanis,18') errors.push('Yanis 18 tile manifest is not ready.');
if (!Array.isArray(manifest.zoomLevels) || ![0,1,2,3,4,5].every(z => manifest.zoomLevels.some(level => level.z === z))) errors.push('Expected tile zoom levels 0–5.');
if (!manifest.attribution || !manifest.attribution.includes('CC BY 4.0')) errors.push('Missing map tile attribution.');
if (!app.includes('raw.githubusercontent.com/rolux/gtadb.org') || !app.includes('PanResponder.create')) errors.push('Interactive map tile integration is missing.');
if (!Array.isArray(loot)) errors.push('Loot catalogue must be a JSON array.');
const invalidLoot = loot.filter(row => !row.id || !row.name || !Number.isFinite(row.x) || !Number.isFinite(row.y) || !['verified','reported','unconfirmed'].includes(row.verification) || !Array.isArray(row.evidence) || row.evidence.length === 0);
if (invalidLoot.length) errors.push('Loot records must include coordinates, an allowed verification state and evidence.');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const unconfirmed = landmarks.filter(p => /unconfirmed/i.test(p.verification)).length;
console.log('PASS: ' + landmarks.length + ' landmarks; ' + unconfirmed + ' explicitly unconfirmed; tile zooms 0–5; attribution, map integration and loot evidence schema valid.');
