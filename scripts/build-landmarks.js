#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const input = path.join(root, 'assets/gtadb-source/map-data/landmarks.json');
const output = path.join(root, 'assets/gtadb-landmarks.json');
if (!fs.existsSync(input)) { console.error('Missing GTADB landmark data. Run npm run map:sync first.'); process.exit(1); }
const raw = JSON.parse(fs.readFileSync(input, 'utf8'));
const knownTypes = new Set(['agriculture','construction','government','hotel','industrial','landmark','leisure','mixed','natural','office','other','public','residential','restaurant','retail','transportation','utilities','service']);
const records = [];
for (const [id, row] of Object.entries(raw)) {
  const xy = row && row[1], address = typeof row?.[0] === 'string' ? row[0] : '';
  if (!Array.isArray(xy) || xy.length < 2 || !xy.every(Number.isFinite)) continue;
  const parts = address.split(',').map(v => v.trim()).filter(Boolean);
  const tags = Array.isArray(row?.[6]) ? row[6].map(String) : [];
  const type = tags.find(t => knownTypes.has(t.toLowerCase())) || 'landmark';
  const uncertain = tags.some(t => /^(unconfirmed|\/\/may-not-exist|\/\/address-ambiguous)$/i.test(t));
  const realWorldReference = typeof row?.[3] === 'string' ? row[3] : null;
  records.push({
    id, name: parts[0] && parts[0] !== '?' ? parts[0] : 'Unlabelled point ' + id,
    area: parts.slice(1).join(', ') || 'Leonida',
    type: type.charAt(0).toUpperCase() + type.slice(1), x: xy[0], y: xy[1], tags,
    status: uncertain ? 'Unconfirmed community entry' : 'Community mapped · not independently verified',
    verification: uncertain ? 'Unconfirmed' : 'Community mapped',
    source: 'GTA VI Landmarks Data (CC BY 4.0) — gtadb.org and contributors',
    realWorldReference,
    condition: tags.includes('demolished') ? 'Possibly removed' : tags.includes('closed') ? 'Marked closed' : null
  });
}
fs.writeFileSync(output, JSON.stringify(records));
console.log('Built ' + records.length + ' GTADB community landmarks.');
