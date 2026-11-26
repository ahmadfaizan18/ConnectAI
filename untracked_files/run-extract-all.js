const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const UA_DIR = 'C:\\Users\\lenovo\\Desktop\\SocialEcho\\.ua';
const tmpDir = `${UA_DIR}\\tmp`;

// Run extract-structure.mjs for each batch 1-13
for (let i = 1; i <= 13; i++) {
  const inputFile = path.join(tmpDir, `ua-file-analyzer-input-${i}.json`);
  const outputFile = path.join(tmpDir, `ua-file-extract-results-${i}.json`);
  
  // Check if input exists
  if (!fs.existsSync(inputFile)) {
    console.error(`Input file missing: ${inputFile}`);
    continue;
  }
  
  try {
    // Run extract-structure.mjs
    // The script uses ESM and imports from @understand-anything/core
    // We need to set the NODE_PATH or use the plugin root
    const pluginRoot = 'C:\\Users\\lenovo\\.agents\\skills\\understand';
    const env = {
      ...process.env,
      NODE_PATH: path.join(pluginRoot, 'packages', 'core', 'dist')
    };
    
    execSync(
      `node "${inputFile}" "${outputFile}"`,
      { 
        cwd: UA_DIR,
        env,
        stdio: 'inherit'
      }
    );
    
    // Check if output was created
    if (fs.existsSync(outputFile)) {
      console.log(`Batch ${i}: SUCCESS`);
    } else {
      console.log(`Batch ${i}: FAILED - output not created`);
    }
  } catch (e) {
    console.log(`Batch ${i}: ERROR - ${e.message}`);
  }
}

console.log('\nAll batches processed.');