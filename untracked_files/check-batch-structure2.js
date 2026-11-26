const fs = require('fs');
const raw = fs.readFileSync('C:\\Users\\lenovo\\Desktop\\SocialEcho\\.ua\\intermediate\\batches.json', 'utf8');
const data = JSON.parse(raw);
const batch6 = data.batches.find(b => b.batchIndex === 6);
if (batch6) {
  console.log('Batch 6 structure:');
  console.log('  files count:', batch6.files.length);
  console.log('  first 3 files:', JSON.stringify(batch6.files.slice(0, 3), null, 2));
  console.log('  batchImportData keys count:', Object.keys(batch6.batchImportData || {}).length);
  console.log('  first 3 importData keys:', Object.keys(batch6.batchImportData || {}).slice(0, 3));
  console.log('  neighborMap keys count:', Object.keys(batch6.neighborMap || {}).length);
} else {
  console.log('Batch 6 not found');
}