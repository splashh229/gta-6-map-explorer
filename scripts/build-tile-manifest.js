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
  const coords = fs.readdirSync(levelPath).map(f => {
    // GTADB's tile filename order is z,y,x (not z,x,y).
    const m = f.match(/^(\d+),(\d+),(\d+)\.jpg$/);
    return m ? { y: Number(m[2]), x: Number(m[3]) } : null;
  }).filter(Boolean);
  if (!coords.length) continue;
  levels.push({ z, count: coords.length,
    minX: Math.min(...coords.map(p => p.x)), maxX: Math.max(...coords.map(p => p.x)),
    minY: Math.min(...coords.map(p => p.y)), maxY: Math.max(...coords.map(p => p.y)) });
}
levels.sort((a,b) => a.z-b.z);
const manifest = {
  ready: levels.length > 0,
  source: 'GTADB.ORG / GTA VI map tiles by contributors',
  tileSet,
  tileSize: 256,
  filePattern: '{z}/{z},{y},{x}.jpg',
  zoomLevels: levels,
  mapWidth: 32768,
  mapHeight: 32768,
  worldOrigin: [0, 0],
  coordinateFormula: 'At zoom z: pixelsPerWorldUnit = 2^(z-5); tileX=floor((worldX+16384)*pixelsPerWorldUnit/256); tileY=floor((16384-worldY)*pixelsPerWorldUnit/256).',
  attribution: 'GTA VI Map Tiles (CC BY 4.0), gtadb.org and all contributors'
};
fs.writeFileSync(output, JSON.stringify(manifest, null, 2));
console.log(`Built tile manifest for ${tileSet}: ${levels.map(l => `z${l.z} (${l.count})`).join(', ')}`);
