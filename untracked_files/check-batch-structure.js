const fs = require('fs');
const raw = fs.readFileSync('C:\\Users\\lenovo\\Desktop\\SocialEcho\\.ua\\intermediate\\batches.json', 'utf8');
const data = JSON.parse(raw);
const batch1 = data.batches.find(b => b.batchIndex === 1);
if (batch1) {
  console.log('Batch 1 structure:');
  console.log('  files count:', batch1.files.length);
  console.log('  first file:', JSON.stringify(batch1.files[0], null, 2));
  console.log('  batchImportData keys count:', Object.keys(batch1.batchImportData || {}).length);
  console.log('  first importData key:', Object.keys(batch1.batchImportData || {})[0]);
  console.log('  neighborMap keys count:', Object.keys(batch1.neighborMap || {}).length);
} else {
  console.log('Batch 1 not found');
}