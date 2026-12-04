#!/usr/bin/env node
// Convert the GTADB GTA VI catalogue into small Metro-friendly JSON chunks.
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const input = path.join(root, 'assets/gtadb-source/map-data/landmarks.json');
const outDir = path.join(root, 'assets/landmarks');
if (!fs.existsSync(input)) {
  console.error('Missing GTADB landmark data. Run npm run map:sync first.');
  process.exit(1);
}
const raw = JSON.parse(fs.readFileSync(input, 'utf8'));
const entries = Object.entries(raw).map(([id, row]) => {
  const address = String(row[0] || '').split(',').map(s => s.trim()).filter(Boolean);
  const tags = Array.isArray(row[6]) ? row[6].map(String) : [];
  const unconfirmed = tags.some(t => /unconfirmed|may-not-exist|rumou?r|hypothesis/i.test(t));
  return {
    id,
    name: address[0] && address[0] !== '?' ? address[0] : 'Unnamed landmark',
    area: address.slice(1).join(', ') || 'Leonida',
    x: Number(row[1]?.[0]),
    y: Number(row[1]?.[1]),
    type: tags.find(t => !/^(L\d+|unconfirmed|may-not-exist|address-ambiguous)$/i.test(t)) || 'landmark',
    tags,
    status: unconfirmed ? 'Unconfirmed' : 'Community mapped'
  };
}).filter(r => Number.isFinite(r.x) && Number.isFinite(r.y));
fs.mkdirSync(outDir, { recursive: true });
for (const name of fs.readdirSync(outDir)) {
  if (/^landmarks-\d+\.json$/.test(name)) fs.unlinkSync(path.join(outDir, name));
}
const chunkSize = 700;
const names = [];
for (let i = 0; i < entries.length; i += chunkSize) {
  const name = `landmarks-${String(names.length + 1).padStart(2, '0')}.json`;
  fs.writeFileSync(path.join(outDir, name), JSON.stringify(entries.slice(i, i + chunkSize)));
  names.push(name);
}
const imports = names.map((name, i) => `import part${i + 1} from './${name}';`).join('\n');
const combined = names.map((_, i) => `...part${i + 1}`).join(', ');
fs.writeFileSync(path.join(outDir, 'index.js'),
  `// GTADB.ORG GTA VI landmark catalogue — CC BY 4.0.\n// Community-mapped landmarks are not a confirmed hidden-loot database.\n${imports}\nexport default [${combined}];\n`);
console.log(`Built ${entries.length} landmark records in ${names.length} chunks.`);
