#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const landmarks = JSON.parse(fs.readFileSync(path.join(root, 'assets/gtadb-landmarks.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'assets/gtadb-tile-manifest.json'), 'utf8'));
const app = fs.readFileSync(path.join(root, 'App.js'), 'utf8');
const errors = [];
if (!Array.isArray(landmarks) || landmarks.length < 5000) errors.push('Expected at least 5,000 imported community landmarks.');
const ids = new Set();
for (const item of landmarks) {
  if (!item.id || ids.has(item.id)) errors.push('Missing or duplicate landmark id: ' + item.id);
  ids.add(item.id);
  if (!Number.isFinite(item.x) || !Number.isFinite(item.y)) errors.push('Invalid coordinates: ' + item.id);
  if (Math.abs(item.x) > 16384 || Math.abs(item.y) > 16384) errors.push('Out-of-range coordinates: ' + item.id);
  if (!item.status || !item.source || !Array.isArray(item.tags)) errors.push('Missing provenance/status fields: ' + item.id);
}
if (!manifest.ready || manifest.tileSet !== 'yanis,18') errors.push('Yanis 18 tile manifest is not ready.');
if (!Array.isArray(manifest.zoomLevels) || ![0,1,2,3,4,5].every(z => manifest.zoomLevels.some(level => typeof level === 'number' ? level === z : level.z === z))) errors.push('Expected tile zoom levels 0–5.');
if (!manifest.attribution || !manifest.attribution.includes('CC BY 4.0')) errors.push('Missing map tile attribution.');
if (!app.includes('react-native-webview') || !app.includes('raw.githubusercontent.com/rolux/gtadb.org')) errors.push('Interactive map tile integration is missing.');
if (errors.length) {
  console.error(errors.join('\\n'));
  process.exit(1);
}
const unconfirmed = landmarks.filter(p => /unconfirmed/i.test(p.status)).length;
console.log('PASS: ' + landmarks.length + ' landmarks; ' + unconfirmed + ' explicitly unconfirmed; tile zooms 0–5; attribution and interactive tile source present.');
