#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const tileRoot = path.join(root, 'assets/gtadb-source/map-tiles/yanis,18');
const output = path.join(root, 'assets/gtadb-tile-manifest.json');
if (!fs.existsSync(tileRoot)) { console.error('Missing Yanis 18 tiles. Run npm run map:sync first.'); process.exit(1); }
const levels = [];
for (const levelName of fs.readdirSync(tileRoot)) {
  const dir = path.join(tileRoot, levelName);
  if (!fs.statSync(dir).isDirectory() || !/^\\d+$/.test(levelName)) continue;
  const z = Number(levelName);
  const coords = fs.readdirSync(dir).map(file => {
    const m = file.match(/^(\\d+),(\\d+),(\\d+)\\.jpg$/);
    return m ? { z:Number(m[1]), y:Number(m[2]), x:Number(m[3]) } : null;
  }).filter(Boolean);
  if (!coords.length) continue;
  levels.push({
    z, count:coords.length,
    minX:Math.min(...coords.map(p=>p.x)), maxX:Math.max(...coords.map(p=>p.x)),
    minY:Math.min(...coords.map(p=>p.y)), maxY:Math.max(...coords.map(p=>p.y))
  });
}
levels.sort((a,b)=>a.z-b.z);
const manifest = {
  ready: levels.length > 0,
  sourceRepository: 'https://github.com/rolux/gtadb.org',
  tileSet: 'yanis,18',
  tileSize: 256,
  filePattern: '{z}/{z},{y},{x}.jpg',
  coordinateSystem: 'GTADB GTA VI game metres; X/Y from -16384 to +16384',
  projection: { originX:-16384, originY:16384, metresPerPixelAtZoom5:1, zoomScale:'2^(z-5)' },
  zoomLevels: levels,
  attribution: 'GTA VI Map Tiles (CC BY 4.0) — https://map.gtadb.org; gtadb.org and all contributors',
  note: 'The mobile app loads the community tiles from the upstream GitHub raw repository in this development build. Before public launch, move to an owned CDN or bundle a permitted tile package.'
};
fs.writeFileSync(output, JSON.stringify(manifest, null, 2) + '\\n');
console.log('Built Yanis 18 tile manifest: ' + levels.map(l=>'z'+l.z+' ('+l.count+' tiles)').join(', '));
