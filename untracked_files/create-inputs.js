const fs = require('fs');
const path = require('path');

// Configuration
const PROJECT_ROOT = 'C:\\Users\\lenovo\\Desktop\\SocialEcho';
const UA_DIR = `${PROJECT_ROOT}\\.ua`;
const batchesData = JSON.parse(
  fs.readFileSync(`${UA_DIR}\\intermediate\\batches.json`, 'utf8')
);

// Make sure tmp dir exists
const tmpDir = `${UA_DIR}\\tmp`;
fs.mkdirSync(tmpDir, { recursive: true });

// For each batch, create the input JSON for file-analyzer
for (const batch of batchesData.batches) {
  const batchIndex = batch.batchIndex;
  const inputPath = `${tmpDir}\\ua-file-analyzer-input-${batchIndex}.json`;
  
  // Check if already exists
  if (fs.existsSync(inputPath)) {
    // console.log(`Input already exists for batch ${batchIndex}`);
    continue;
  }
  
  const batchFiles = batch.files;
  const batchImportData = batch.batchImportData || {};
  const neighborMap = batch.neighborMap || {};
  
  const input = {
    projectRoot: PROJECT_ROOT,
    batchFiles,
    batchImportData,
    neighborMap
  };
  
  fs.writeFileSync(inputPath, JSON.stringify(input, null, 2));
  // console.log(`Created input for batch ${batchIndex}: ${batchFiles.length} files`);
}

console.log('Input file creation complete.');
// List created files
const inputFiles = fs.readdirSync(tmpDir).filter(f => f.startsWith('ua-file-analyzer-input-') && f.endsWith('.json'));
console.log(`Created ${inputFiles.length} input files:`);
inputFiles.sort().forEach(f => console.log(`  - ${f}`));