#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const tileRoot = path.join(root, 'assets/gtadb-source/map-tiles');
const output = path.join(root, 'assets/gtadb-tile-manifest.json');
if (!fs.existsSync(tileRoot)) {
  console.error('Missing map tiles. Run npm run map:sync first.');
  process.exit(1);
}
const tileSet = fs.readdirSync(tileRoot).find(name => fs.statSync(path.join(tileRoot, name)).isDirectory());
if (!tileSet) throw new Error('No tile set directory found.');
const levels = [];
for (const levelName of fs.readdirSync(path.join(tileRoot, tileSet))) {
  const levelPath = path.join(tileRoot, tileSet, levelName);
  if (!fs.statSync(levelPath).isDirectory() || !/^\d+$/.test(levelName)) continue;
  const z = Number(levelName);
  const coords = fs.readdirSync(levelPath).map(file => {
    const match = file.match(/^(\d+),(\d+),(\d+)\.jpg$/);
    return match ? { y: Number(match[2]), x: Number(match[3]) } : null;
  }).filter(Boolean);
  if (!coords.length) continue;
  levels.push({
    z, count: coords.length,
    minX: Math.min(...coords.map(p => p.x)), maxX: Math.max(...coords.map(p => p.x)),
    minY: Math.min(...coords.map(p => p.y)), maxY: Math.max(...coords.map(p => p.y))
  });
}
levels.sort((a,b) => a.z-b.z);
const manifest = {
  ready: levels.length > 0,
  sourceRepository: 'https://github.com/rolux/gtadb.org',
  tileSet,
  tileSize: 256,
  tileFilePattern: '{z}/{z},{y},{x}.jpg',
  coordinateSystem: 'GTADB GTA VI game metres; X and Y range -16384 to +16384',
  projection: {
    originX: -16384,
    originY: 16384,
    metresPerPixelAtZoom5: 1,
    zoomScale: '2^(z-5)'
  },
  zoomLevels: levels,
  tileAttribution: 'GTA VI Map Tiles (CC BY 4.0) — https://map.gtadb.org; gtadb.org and all contributors',
  landmarkAttribution: 'GTA VI Landmarks Data (CC BY 4.0) — https://map.gtadb.org; gtadb.org and all contributors'
};
fs.writeFileSync(output, JSON.stringify(manifest, null, 2));
console.log(`Built tile manifest for ${tileSet}: ${levels.map(l => `z${l.z} (${l.count})`).join(', ')}`);
