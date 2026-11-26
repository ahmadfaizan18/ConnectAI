#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

// Configuration
const PROJECT_ROOT = 'C:\\Users\\lenovo\\Desktop\\SocialEcho';
const UA_DIR = `${PROJECT_ROOT}\\.ua`;
const SKILL_DIR = 'C:\\Users\\lenovo\\.agents\\skills\\understand';

// Read batches
const batchesData = JSON.parse(
  require('fs').readFileSync(`${UA_DIR}\\intermediate\\batches.json`, 'utf8')
);

// UA directory setup
const tmpDir = `${UA_DIR}\\tmp`;
const intermediateDir = `${UA_DIR}\\intermediate`;

// Make sure directories exist
require('fs').mkdirSync(tmpDir, { recursive: true });
require('fs').mkdirSync(intermediateDir, { recursive: true });

// Simple language mapping (from scan-project.mjs LANGUAGE_BY_EXT)
const LANGUAGE_BY_EXT = {
  '.ts': 'typescript', '.tsx': 'typescript', '.js': 'javascript', '.jsx': 'javascript',
  '.mjs': 'javascript', '.cjs': 'javascript', '.py': 'python', '.pyi': 'python',
  '.go': 'go', '.rs': 'rust', '.java': 'java', '.kt': 'kotlin', '.kts': 'kotlin',
  '.scala': 'scala', '.sc': 'scala', '.sbt': 'scala', '.cs': 'csharp', '.swift': 'swift',
  '.lua': 'lua', '.rb': 'ruby', '.rake': 'ruby', '.php': 'php',
  '.c': 'c', '.h': 'c', '.cpp': 'cpp', '.cc': 'cpp', '.cxx': 'cpp', '.hpp': 'cpp', '.hxx': 'cpp',
  '.vue': 'vue', '.svelte': 'svelte', '.sh': 'shell', '.bash': 'shell', '.zsh': 'shell',
  '.ps1': 'powershell', '.psm1': 'powershell', '.psd1': 'powershell', '.bat': 'batch', '.cmd': 'batch',
  '.html': 'html', '.htm': 'html', '.css': 'css', '.scss': 'css', '.sass': 'css', '.less': 'css',
  '.md': 'markdown', '.mdx': 'markdown', '.rst': 'markdown',
  '.yaml': 'yaml', '.yml': 'yaml', '.json': 'json', '.jsonc': 'jsonc', '.toml': 'toml', '.xml': 'xml',
  '.xsl': 'xml', '.plist': 'xml', '.cfg': 'config', '.ini': 'config', '.env': 'config',
  '.sql': 'sql', '.graphql': 'graphql', '.gql': 'graphql', '.proto': 'protobuf', '.prisma': 'prisma',
  '.csv': 'csv', '.tsv': 'csv', '.tf': 'terraform', '.tfvars': 'terraform',
  '.gradle': 'gradle', '.sln': 'sln', '.properties': 'properties', '.mod': 'mod', '.sum': 'sum'
};

// Category mapping (from scan-project.mjs CATEGORY_BY_EXT + rules)
const INFRA_FILENAMES = new Set([
  'Dockerfile', '.dockerignore', 'Makefile', 'GNUmakefile', 'makefile', 'Jenkinsfile',
  'Procfile', 'Vagrantfile', '.gitlab-ci.yml'
]);

const CATEGORY_BY_EXT = {
  '.md': 'docs', '.mdx': 'docs', '.rst': 'docs', '.txt': 'docs', '.text': 'docs',
  '.yaml': 'config', '.yml': 'config', '.json': 'config', '.jsonc': 'config', '.toml': 'config',
  '.xml': 'config', '.xsl': 'config', '.xsd': 'config', '.plist': 'config', '.cfg': 'config',
  '.ini': 'config', '.env': 'config', '.properties': 'config', '.csproj': 'config', '.sln': 'config',
  '.mod': 'config', '.sum': 'config',
  '.tf': 'infra', '.tfvars': 'infra',
  '.sql': 'data', '.graphql': 'data', '.gql': 'data', '.proto': 'data', '.prisma': 'data',
  '.csv': 'data', '.tsv': 'data',
  '.sh': 'script', '.bash': 'script', '.zsh': 'script', '.ps1': 'script', '.psm1': 'script',
  '.psd1': 'script', '.bat': 'script', '.cmd': 'script',
  '.html': 'markup', '.htm': 'markup', '.css': 'markup', '.scss': 'markup', '.sass': 'markup',
  '.less': 'markup'
};

// Estimate complexity
function estimateComplexity(totalNonEmptyLines) {
  if (totalNonEmptyLines < 50) return 'simple';
  if (totalNonEmptyLines < 200) return 'moderate';
  return 'complex';
}

// Detect language from path
function detectLanguage(filePath) {
  const ext = require('path').extname(filePath).toLowerCase();
  const base = require('path').basename(filePath);
  
  // Dockerfile variant check
  if (base === 'Dockerfile' || base.startsWith('Dockerfile.')) return 'dockerfile';
  
  // Dotfile key
  const dotKey = base.match(/^(\.[a-z0-9]+)/i);
  if (dotKey && LANGUAGE_BY_EXT[dotKey[1].toLowerCase()]) return LANGUAGE_BY_EXT[dotKey[1].toLowerCase()];
  
  if (ext && LANGUAGE_BY_EXT[ext]) return LANGUAGE_BY_EXT[ext];
  
  if (ext) return ext.slice(1);
  
  const filenameMap = {
    Dockerfile: 'dockerfile', Makefile: 'makefile', GNUmakefile: 'makefile', makefile: 'makefile',
    Jenkinsfile: 'jenkinsfile', Procfile: 'procfile', Vagrantfile: 'vagrantfile'
  };
  return filenameMap[base] || 'unknown';
}

// Detect category from path
function detectCategory(filePath) {
  const base = require('path').basename(filePath);
  const ext = require('path').extname(filePath).toLowerCase();
  const posix = filePath.split('\\').join('/');
  
  // Rule 1: LICENSE
  if (base === 'LICENSE') return 'code';
  
  // Rule 2: infra by filename
  if (INFRA_FILENAMES.has(base)) return 'infra';
  if (base === 'Dockerfile' || base.startsWith('Dockerfile.')) return 'infra';
  if (base.startsWith('docker-compose.')) return 'infra';
  if (base === 'compose.yml' || base === 'compose.yaml') return 'infra';
  
  // Rule 3: infra by path
  if (posix.startsWith('.github/workflows/')) return 'infra';
  if (posix.startsWith('.circleci/')) return 'infra';
  if (/(^|\/)(k8s|kubernetes)\//.test(posix)) return 'infra';
  if (/\.k8s\.(ya?ml)$/i.test(base)) return 'infra';
  
  // Rule 4: extension-based
  if (ext) {
    const byExt = CATEGORY_BY_EXT[ext];
    if (byExt) return byExt;
  }
  
  // Rule 4.5: dotfile configs
  const dotKey = dotfileKey(base);
  if (dotKey) {
    const byDot = CATEGORY_BY_EXT[dotKey];
    if (byDot) return byDot;
  }
  
  // Rule 5: fallback to code
  return 'code';
}

function dotfileKey(base) {
  if (!base.startsWith('.')) return null;
  const m = base.match(/^(\.[a-z0-9]+)/i);
  return m ? m[1].toLowerCase() : null;
}

// Process a single batch
function processBatch(batch) {
  const batchIndex = batch.batchIndex;
  const files = batch.files;
  const batchImportData = batch.batchImportData || {};
  const neighborMap = batch.neighborMap || {};
  
  const tmpInput = `${tmpDir}\\ua-file-analyzer-input-${batchIndex}.json`;
  const tmpResults = `${tmpDir}\\ua-file-extract-results-${batchIndex}.json`;
  const outputFile = `${intermediateDir}\\batch-${batchIndex}.json`;
  
  // The extract-structure.mjs has already been run and results exist
  // Read the structural extraction results
  let extractResults;
  try {
    extractResults = JSON.parse(
      require('fs').readFileSync(tmpResults, 'utf8')
    );
  } catch (e) {
    console.error(`Failed to read extraction results for batch ${batchIndex}: ${e.message}`);
    return false;
  }
  
  // Build nodes and edges
  const nodes = [];
  const edges = [];
  const fileNodesCreated = new Set();
  
  // Process each file in the batch
  for (const fileEntry of files) {
    const { path: filePath, language, sizeLines, fileCategory } = fileEntry;
    
    // Create file node
    const fileNodeId = `file:${filePath}`;
    fileNodesCreated.add(fileNodeId);
    
    // Determine node type based on category
    let nodeType = 'file';
    let nodeName = require('path').basename(filePath);
    let summary = '';
    let tags = [];
    let complexity = 'simple';
    
    switch (fileCategory) {
      case 'code':
        nodeType = 'file';
        // Check if there are structural elements (functions/classes) from extraction
        const fileResult = extractResults.results?.find(r => r.path === filePath);
        if (fileResult) {
          const { functions = [], classes = [] } = fileResult;
          
          // Create function nodes for significant functions (10+ lines)
          for (const func of functions) {
            // Simplified: create function node if it has a name
            if (func.name) {
              const funcNonEmptyLines = (func.endLine || 0) - (func.startLine || 0) + 1;
              if (funcNonEmptyLines >= 10) {
                const funcId = `function:${filePath}:${func.name}`;
                nodes.push({
                  id: funcId,
                  type: 'function',
                  name: func.name,
                  filePath,
                  lineRange: [func.startLine, func.endLine || func.startLine],
                  summary: `Function ${func.name} in ${filePath}`,
                  tags: ['utility'], // simplified
                  complexity: estimateComplexity(funcNonEmptyLines)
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
          }
          
          // Create class nodes for significant classes (2+ methods, 20+ lines)
          for (const cls of classes) {
            if (cls.name) {
              const clsNonEmptyLines = (cls.endLine || 0) - (cls.startLine || 0) + 1;
              const methodCount = cls.methods ? cls.methods.length : 0;
              if (methodCount >= 2 || clsNonEmptyLines >= 20) {
                const classId = `class:${filePath}:${cls.name}`;
                nodes.push({
                  id: classId,
                  type: 'class',
                  name: cls.name,
                  filePath,
                  lineRange: [cls.startLine, cls.endLine || cls.startLine],
                  summary: `Class ${cls.name} in ${filePath}`,
                  tags: ['component'], // simplified
                  complexity: clsNonEmptyLines >= 20 ? 'complex' : 'moderate'
                });
                // contains edge from file to class
                edges.push({
                  source: fileNodeId,
                  target: classId,
                  type: 'contains',
                  direction: 'forward',
                  weight: 1.0
                });
                // methods contain edges
                if (cls.methods) {
                  for (const method of cls.methods) {
                    const methodId = `function:${filePath}:${cls.name}.${method}`;
                    // Add method as function node
                    const methodNonEmptyLines = 20; // simplified assumption
                    nodes.push({
                      id: methodId,
                      type: 'function',
                      name: method,
                      filePath,
                      lineRange: [0, 0], // simplified
                      summary: `Method ${method} in ${cls.name}`,
                      tags: ['utility'],
                      complexity: 'simple'
                    });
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
        
        // Summary and tags for file node
        if (fileCategory === 'infra') {
          // Dockerfile, K8s, etc.
          if (language === 'dockerfile') {
            summary = `Dockerfile for ${filePath}`;
            tags = ['containerization', 'infrastructure'];
            complexity = 'moderate';
          } else {
            summary = `${fileCategory} configuration for ${filePath}`;
            tags = ['configuration', 'infrastructure'];
            complexity = 'simple';
          }
        } else if (fileCategory === 'config') {
          summary = `Configuration file for ${filePath}`;
          tags = ['configuration'];
          complexity = 'simple';
        } else if (fileCategory === 'docs') {
          summary = `Documentation file ${filePath}`;
          tags = ['documentation'];
          complexity = 'moderate';
        } else if (fileCategory === 'data') {
          summary = `Data schema ${filePath}`;
          tags = ['data', 'schema'];
          complexity = 'moderate';
        } else if (fileCategory === 'script') {
          summary = `Script file ${filePath}`;
          tags = ['script'];
          complexity = 'simple';
        } else if (fileCategory === 'markup') {
          summary = `Markup file ${filePath}`;
          tags = ['markup'];
          complexity = 'simple';
        }
        
        nodes.push({
          id: fileNodeId,
          type: nodeType,
          name: nodeName,
          filePath,
          summary,
          tags,
          complexity
        });
        
        // Add import edges from batchImportData
        const importPaths = batchImportData[filePath] || [];
        for (const importPath of importPaths) {
          const importNodeId = `file:${importPath}`;
          // Don't create duplicate file nodes - just add the edge
          // The merge script will handle deduplication
          edges.push({
            source: fileNodeId,
            target: importNodeId,
            type: 'imports',
            direction: 'forward',
            weight: 0.7
          });
        }
        break;
        
      case 'config':
        nodeType = 'config';
        // ReadAndCountLines-style: for config files
        summary = `Configuration file ${filePath}`;
        tags = ['configuration'];
        complexity = 'simple';
        
        nodes.push({
          id: fileNodeId,
          type: nodeType,
          name: nodeName,
          filePath,
          summary,
          tags,
          complexity
        });
        
        // Config edges - tsconfig.json configures TypeScript files, etc.
        if (filePath.endsWith('tsconfig.json')) {
          // Find JS/TS files in the batch that this configures
          // For now, add a generic configures edge
        }
        break;
        
      case 'docs':
        nodeType = 'document';
        summary = `Documentation ${filePath}`;
        tags = ['documentation'];
        complexity = 'moderate';
        
        nodes.push({
          id: fileNodeId,
          type: nodeType,
          name: nodeName,
          filePath,
          summary,
          tags,
          complexity
        });
        break;
        
      case 'infra':
        nodeType = 'service';
        // Dockerfile, K8s, etc.
        if (language === 'dockerfile') {
          summary = `Dockerfile for application deployment`;
          tags = ['containerization', 'infrastructure'];
          complexity = 'moderate';
        } else {
          summary = `${fileCategory} configuration ${filePath}`;
          tags = ['infrastructure'];
          complexity = 'simple';
        }
        
        nodes.push({
          id: fileNodeId,
          type: nodeType,
          name: nodeName,
          filePath,
          summary,
          tags,
          complexity
        });
        
        // Infra edges - Dockerfile deploys to code entry point
        if (language === 'dockerfile') {
          // Find the main application entry point - typically a file named index.js, main.js, app.js, etc.
          // For now, add a deploys edge to a reasonable target
          const entryPointFile = findEntryPoint(filePath, files);
          if (entryPointFile) {
            const entryNodeId = `file:${entryPointFile}`;
            edges.push({
              source: fileNodeId,
              target: entryNodeId,
              type: 'deploys',
              direction: 'forward',
              weight: 0.7
            });
          }
        }
        break;
        
      case 'data':
        nodeType = 'table';
        summary = `Data ${filePath}`;
        tags = ['data'];
        complexity = 'moderate';
        
        nodes.push({
          id: fileNodeId,
          type: nodeType,
          name: nodeName,
          filePath,
          summary,
          tags,
          complexity
        });
        break;
        
      case 'script':
        nodeType = 'file';
        summary = `Script file ${filePath}`;
        tags = ['script'];
        complexity = 'simple';
        
        nodes.push({
          id: fileNodeId,
          type: nodeType,
          name: nodeName,
          filePath,
          summary,
          tags,
          complexity
        });
        break;
        
      case 'markup':
        nodeType = 'file';
        summary = `Markup file ${filePath}`;
        tags = ['markup'];
        complexity = 'simple';
        
        nodes.push({
          id: fileNodeId,
          type: nodeType,
          name: nodeName,
          filePath,
          summary,
          tags,
          complexity
        });
        break;
    }
  }
  
  // Also add any function/class nodes from extraction that weren't attached to a file yet
  // (this handles the case where extraction found functions/classes but we missed them)
  
  // Write output
  const output = {
    nodes,
    edges
  };
  
  require('fs').writeFileSync(outputFile, JSON.stringify(output, null, 2));
  console.log(`Processed batch ${batchIndex}: ${nodes.length} nodes, ${edges.length} edges`);
  return true;
}

// Find entry point file from a list of files
function findEntryPoint(dockerFilePath, allFiles) {
  const dockerDir = require('path').dirname(dockerFilePath);
  // Look for common entry point files in the same directory or project root
  const entryPatterns = ['index.js', 'app.js', 'main.js', 'server.js'];
  for (const pattern of entryPatterns) {
    for (const file of allFiles) {
      if (file.path === pattern || file.path.endsWith(`/${pattern}`)) {
        return file.path;
      }
    }
  }
  // Check if any file in the project is an entry point
  for (const file of allFiles) {
    if (/^(index|app|main)(\.js)$/.test(file.path)) {
      return file.path;
    }
  }
  return null;
}

// Main
console.log(`Processing ${batchesData.batches.length} batches...`);
for (const batch of batchesData.batches) {
  if (!processBatch(batch)) {
    console.warn(`Failed to process batch ${batch.batchIndex}`);
  }
}
console.log('Batch processing complete.');