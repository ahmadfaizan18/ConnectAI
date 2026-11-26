const fs = require('fs');
const path = require('path');

// Configuration
const PROJECT_ROOT = 'C:\\Users\\lenovo\\Desktop\\SocialEcho';
const UA_DIR = `${PROJECT_ROOT}\\.ua`;
const tmpDir = `${UA_DIR}\\tmp`;
const intermediateDir = `${UA_DIR}\\intermediate`;

// Make sure directories exist
fs.mkdirSync(tmpDir, { recursive: true });
fs.mkdirSync(intermediateDir, { recursive: true });

// Read batches
const batchesData = JSON.parse(
  fs.readFileSync(`${UA_DIR}\\intermediate\\batches.json`, 'utf8')
);

// Process each batch
for (const batch of batchesData.batches) {
  const batchIndex = batch.batchIndex;
  const inputPath = `${tmpDir}\\ua-file-analyzer-input-${batchIndex}.json`;
  const resultsPath = `${tmpDir}\\ua-file-extract-results-${batchIndex}.json`;
  const outputPath = `${intermediateDir}\\batch-${batchIndex}.json`;
  
  // Read extraction results
  let extractResults;
  try {
    extractResults = JSON.parse(fs.readFileSync(resultsPath, 'utf8'));
  } catch (e) {
    console.error(`Failed to read results for batch ${batchIndex}: ${e.message}`);
    continue;
  }
  
  // Read batch import data
  let batchImportData;
  try {
    const input = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
    batchImportData = input.batchImportData;
  } catch (e) {
    console.error(`Failed to read input for batch ${batchIndex}: ${e.message}`);
    continue;
  }
  
  const nodes = [];
  const edges = [];
  
  // Build a map of file paths to their nodes for edge target validation
  const fileNodeIds = new Set();
  
  // Process each file in the batch
  for (const fileEntry of batch.files) {
    const { path: filePath, language, sizeLines, fileCategory } = fileEntry;
    const fileNodeId = `file:${filePath}`;
    fileNodeIds.add(fileNodeId);
    
    let nodeType = 'file';
    let nodeName = path.basename(filePath);
    let summary = '';
    let tags = [];
    let complexity = 'simple';
    
    // Process based on fileCategory
    switch (fileCategory) {
      case 'code':
        nodeType = 'file';
        
        // Get structural extraction result for this file
        const fileResult = extractResults.results?.find(r => r.path === filePath);
        
        // Add function and class nodes from extraction
        if (fileResult) {
          const { functions = [], classes = [] } = fileResult;
          
          // Add function nodes (significant: 10+ lines)
          for (const func of functions) {
            if (func.name && (func.endLine - func.startLine + 1) >= 10) {
              const funcId = `function:${filePath}:${func.name}`;
              
              // Determine complexity based on non-empty lines
              const nonEmptyLines = func.endLine - func.startLine + 1;
              const funcComplexity = nonEmptyLines < 50 ? 'simple' : nonEmptyLines < 200 ? 'moderate' : 'complex';
              
              nodes.push({
                id: funcId,
                type: 'function',
                name: func.name,
                filePath,
                lineRange: [func.startLine, func.endLine],
                summary: `Function ${func.name}`,
                tags: ['utility'],
                complexity: funcComplexity
              });
              
              // contains edge from file to function
              edges.push({
                source: fileNodeId,
                target: funcId,
                type: 'contains',
                direction: 'forward',
                weight: 1.0
              });
            }
          }
          
          // Add class nodes (significant: 2+ methods or 20+ lines)
          for (const cls of classes) {
            if (cls.name) {
              const methodCount = cls.methods ? cls.methods.length : 0;
              const clsNonEmptyLines = cls.endLine - cls.startLine + 1;
              const hasSignificantMethods = methodCount >= 2;
              const hasSignificantLines = clsNonEmptyLines >= 20;
              
              if (hasSignificantMethods || hasSignificantLines) {
                const classId = `class:${filePath}:${cls.name}`;
                
                const clsComplexity = clsNonEmptyLines < 50 ? 'simple' : clsNonEmptyLines < 200 ? 'moderate' : 'complex';
                
                nodes.push({
                  id: classId,
                  type: 'class',
                  name: cls.name,
                  filePath,
                  lineRange: [cls.startLine, cls.endLine],
                  summary: `Class ${cls.name}`,
                  tags: ['component'],
                  complexity: clsComplexity
                });
                
                // contains edge from file to class
                edges.push({
                  source: fileNodeId,
                  target: classId,
                  type: 'contains',
                  direction: 'forward',
                  weight: 1.0
                });
                
                // Add method nodes
                if (cls.methods) {
                  for (const method of cls.methods) {
                    const methodId = `function:${filePath}:${cls.name}.${method}`;
                    nodes.push({
                      id: methodId,
                      type: 'function',
                      name: method,
                      filePath,
                      lineRange: [0, 0], // simplified
                      summary: `Method ${method}`,
                      tags: ['utility'],
                      complexity: 'simple'
                    });
                    // contains edge from class to method
                    edges.push({
                      source: classId,
                      target: methodId,
                      type: 'contains',
                      direction: 'forward',
                      weight: 1.0
                    });
                  }
                }
              }
            }
          }
        }
        
        // Determine summary and tags based on category and language
        if (language === 'dockerfile') {
          summary = `Dockerfile for application containerization`;
          tags = ['containerization', 'infrastructure'];
          complexity = 'moderate';
        } else if (filePath.includes('package.json')) {
          summary = `Package configuration for ${filePath}`;
          tags = ['configuration', 'build-system'];
          complexity = 'simple';
        } else if (filePath.endsWith('.test.' + path.extname(filePath).toLowerCase().slice(1)) || 
                   filePath.match(/_test\./i) || 
                   filePath.match(/_test$/i)) {
          summary = `Test file for ${filePath}`;
          tags = ['test'];
          complexity = 'moderate';
        } else {
          summary = `Source code file ${filePath}`;
          // Use structural data to inform tags
          if (fileResult) {
            const funcCount = fileResult.functions?.length || 0;
            const classCount = fileResult.classes?.length || 0;
            if (funcCount > 0 && classCount === 0) tags = ['utility'];
            if (classCount > 0 && funcCount === 0) tags = ['component'];
            if (funcCount > 0 && classCount > 0) tags = ['utility', 'component'];
          }
          if (tags.length === 0) tags = ['utility'];
          complexity = estimateComplexity(sizeLines);
        }
        break;
        
      case 'config':
        nodeType = 'config';
        summary = `Configuration file ${filePath}`;
        tags = ['configuration'];
        complexity = 'simple';
        
        // Special handling for common config files
        if (path.basename(filePath) === 'tsconfig.json') {
          tags.push('typescript');
        } else if (path.basename(filePath) === 'package.json') {
          tags.push('javascript');
          tags.push('build');
        } else if (path.basename(filePath) === '.env') {
          tags.push('environment');
        }
        break;
        
      case 'docs':
        nodeType = 'document';
        summary = `Documentation ${filePath}`;
        tags = ['documentation'];
        complexity = 'moderate';
        break;
        
      case 'infra':
        nodeType = 'service';
        
        if (language === 'dockerfile') {
          summary = `Dockerfile for application deployment`;
          tags = ['containerization', 'infrastructure'];
          complexity = 'moderate';
          
          // Add deploys edge to main entry point
          // Find the main application file in the batch
          const mainFiles = batch.files.filter(f => 
            /^index\.(js|tsx?|jsx)$/.test(f.path) || 
            /^app\.(js|tsx?|jsx)$/.test(f.path) ||
            /^main\.(js|py|go)$/.test(f.path)
          );
          
          if (mainFiles.length > 0) {
            const mainFile = mainFiles[0];
            const mainNodeId = `file:${mainFile.path}`;
            if (fileNodeIds.has(mainNodeId)) {
              edges.push({
                source: fileNodeId,
                target: mainNodeId,
                type: 'deploys',
                direction: 'forward',
                weight: 0.7
              });
            }
          }
        } else {
          summary = `Infrastructure file ${filePath}`;
          tags = ['infrastructure'];
          complexity = 'simple';
        }
        break;
        
      case 'data':
        // Determine sub-type
        let subType = 'table';
        const lowerPath = filePath.toLowerCase();
        if (lowerPath.endsWith('.graphql') || lowerPath.endsWith('.gql')) {
          subType = 'schema';
          tags = ['api-schema', 'schema-definition'];
        } else if (lowerPath.endsWith('.proto')) {
          subType = 'schema';
          tags = ['schema-definition', 'data-pipeline'];
        } else if (lowerPath.endsWith('.prisma')) {
          subType = 'schema';
          tags = ['schema-definition'];
        } else if (lowerPath.includes('migration') || lowerPath.includes('Migration')) {
          subType = 'table';
          tags = ['migration', 'database'];
        } else {
          tags = ['data'];
        }
        
        nodeType = subType === 'table' ? 'table' : 'schema';
        summary = `${subType} ${filePath}`;
        complexity = 'moderate';
        break;
        
      case 'script':
        nodeType = 'file';
        summary = `Script file ${filePath}`;
        tags = ['script'];
        complexity = 'simple';
        break;
        
      case 'markup':
        nodeType = 'file';
        summary = `Markup file ${filePath}`;
        tags = ['markup'];
        complexity = 'simple';
        break;
    }
    
    // Add the file node itself
    nodes.push({
      id: fileNodeId,
      type: nodeType,
      name: nodeName,
      filePath,
      summary,
      tags,
      complexity
    });
  }
  
  // Add import edges from batchImportData
  // We need to add edges for each import path in batchImportData
  // But we need to make sure target nodes exist
  
  // First, collect all file node IDs from this batch
  const allBatchFileNodes = new Set();
  for (const fe of batch.files) {
    allBatchFileNodes.add(`file:${fe.path}`);
  }
  
  // Add import edges
  for (const fileEntry of batch.files) {
    const filePath = fileEntry.path;
    const fileNodeId = `file:${filePath}`;
    const importPaths = batchImportData[filePath] || [];
    
    for (const importPath of importPaths) {
      const targetNodeId = `file:${importPath}`;
      
      // Check if target node exists in our node list
      // If not, we still add the edge - the merge script will handle it
      edges.push({
        source: fileNodeId,
        target: targetNodeId,
        type: 'imports',
        direction: 'forward',
        weight: 0.7
      });
    }
  }
  
  // Write output
  const output = {
    nodes,
    edges
  };
  
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
  console.log(`Processed batch ${batchIndex}: ${nodes.length} nodes, ${edges.length} edges -> ${outputPath}`);
}

console.log('All batches processed.');

// Helper function
function estimateComplexity(totalLines) {
  if (totalLines < 50) return 'simple';
  if (totalLines < 200) return 'moderate';
  return 'complex';
}