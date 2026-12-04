#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const input = path.join(root, 'assets/gtadb-source/map-data/landmarks.json');
const output = path.join(root, 'assets/gtadb-landmarks.json');
if (!fs.existsSync(input)) {
  console.error('Missing GTADB landmark data. Run npm run map:sync first.');
  process.exit(1);
}
const raw = JSON.parse(fs.readFileSync(input, 'utf8'));
const entries = Object.entries(raw).map(([id, row]) => {
  if (!Array.isArray(row) || !Array.isArray(row[1]) || row[1].length < 2) return null;
  const [gameAddress = '', coords = [], , realAddress = '', realCoords = null, , tags = []] = row;
  const parts = String(gameAddress).split(',').map(s => s.trim()).filter(Boolean);
  const first = parts[0] || '';
  const name = first && first !== '?' ? first : `Mapped landmark ${id}`;
  const area = parts.slice(first && first !== '?' ? 1 : 0).join(', ') || 'Leonida';
  const normalizedTags = Array.isArray(tags) ? tags.map(String) : [];
  const isUnconfirmed = normalizedTags.some(t => /unconfirmed|may-not-exist|rumou?r|hypothesis/i.test(t));
  const type = normalizedTags.find(t => !/^L\d+$/i.test(t) && !/unconfirmed|may-not-exist|address-ambiguous/i.test(t)) || 'landmark';
  return {
    id, name, area, type: type.replace(/-/g, ' '),
    x: Number(coords[0]), y: Number(coords[1]), tags: normalizedTags,
    verification: isUnconfirmed ? 'Unconfirmed' : 'Community mapped',
    source: 'GTADB.ORG and contributors (CC BY 4.0)',
    realWorldReference: realAddress || null,
    realWorldCoordinates: Array.isArray(realCoords) ? realCoords : null
  };
}).filter(row => row && Number.isFinite(row.x) && Number.isFinite(row.y));
fs.writeFileSync(output, JSON.stringify(entries));
console.log(`Built ${entries.length} community landmark records → ${path.relative(root, output)}`);
