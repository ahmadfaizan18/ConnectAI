const { readFileSync } = require('fs');
const raw = readFileSync('C:\\Users\\lenovo\\Desktop\\SocialEcho\\.ua\\intermediate\\batches.json', 'utf8');
const data = JSON.parse(raw);
const batches = data.batches;
const result = batches.map(b => ({
  batchIndex: b.batchIndex,
  fileCount: b.files.length,
  importCount: Object.keys(b.batchImportData || {}).length,
  hasNeighborMap: Object.keys(b.neighborMap || {}).length > 0
}));
console.log(JSON.stringify(result, null, 2));