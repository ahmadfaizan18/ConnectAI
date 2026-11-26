const fs = require('fs');
const raw = fs.readFileSync('C:\\Users\\lenovo\\Desktop\\SocialEcho\\.ua\\intermediate\\batches.json', 'utf8');
const data = JSON.parse(raw);
console.log('Keys:', Object.keys(data));
console.log('Total batches:', data.batches.length);
console.log('Batch indices:', data.batches.map(b => b.batchIndex));
console.log('Batch 0 exists:', data.batches.some(b => b.batchIndex === 0));