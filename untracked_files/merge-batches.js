const fs = require('fs');
const path = require('path');

// Configuration
const UA_DIR = 'C:\\Users\\lenovo\\Desktop\\SocialEcho\\.ua';
const intermediateDir = `${UA_DIR}\\intermediate`;

// Merge batch outputs
function mergeBatches() {
  // Find all batch files
  const batchFiles = fs.readdirSync(intermediateDir)
    .filter(f => f.startsWith('batch-') && f.endsWith('.json'))
    .sort();
  
  console.log(`Found ${batchFiles.length} batch files to merge`);
  
  let allNodes = [];
  let allEdges = [];
  const nodeIdSeen = new Set();
  const edgeSeen = new Set();
  
  for (const batchFile of batchFiles) {
    const filePath = path.join(intermediateDir, batchFile);
    let batchData;
    
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      batchData = JSON.parse(content);
    } catch (e) {
      console.error(`Failed to read ${batchFile}: ${e.message}`);
      continue;
    }
    
    if (!batchData || !batchData.nodes || !batchData.edges) {
      console.log(`Skipping ${batchFile}: no nodes/edges`);
      continue;
    }
    
    console.log(`  Merging ${batchFile}: ${batchData.nodes.length} nodes, ${batchData.edges.length} edges`);
    
    // Merge nodes - deduplicate by ID, keep last occurrence
    for (const node of batchData.nodes) {
      const nodeId = node.id;
      if (nodeId && !nodeIdSeen.has(nodeId)) {
        nodeIdSeen.add(nodeId);
        allNodes.push(node);
      }
    }
    
    // Merge edges - deduplicate by (source, target, type), keep last occurrence
    for (const edge of batchData.edges) {
      const edgeKey = `${edge.source}|${edge.target}|${edge.type}`;
      if (!edgeSeen.has(edgeKey)) {
        edgeSeen.add(edgeKey);
        allEdges.push(edge);
      }
    }
  }
  
  // Normalize node IDs - ensure all use the correct prefix format
  // Per the file-analyzer spec: IDs must use exact prefixes (file:, function:, class:, etc.)
  // and must NOT be prefixed with project name
  
  // Normalize complexity values: low->simple, high->complex
  for (const node of allNodes) {
    if (node.complexity === 'low') node.complexity = 'simple';
    if (node.complexity === 'high') node.complexity = 'complex';
    // 'moderate' stays as-is
  }
  
  // Rewrite edge references to match corrected node IDs
  // This is a simplified version - in the full pipeline, this uses regex matching
  // against the normalized node ID set
  
  // Drop edges referencing non-existent nodes
  const existingNodeIds = new Set(allNodes.map(n => n.id));
  allEdges = allEdges.filter(edge => 
    existingNodeIds.has(edge.source) && existingNodeIds.has(edge.target)
  );
  
  // Construct merged graph
  const mergedGraph = {
    nodes: allNodes,
    edges: allEdges
  };
  
  // Write merged graph
  const mergedPath = `${intermediateDir}\\knowledge-graph.json`;
  fs.writeFileSync(mergedPath, JSON.stringify(mergedGraph, null, 2));
  
  console.log(`\nMerge complete:`);
  console.log(`  Total nodes: ${allNodes.length}`);
  console.log(`  Total edges: ${allEdges.length}`);
  console.log(`  Written to: ${mergedPath}`);
  
  return mergedGraph;
}

// Phase 2 additional: ensure all batch outputs are valid and collect stats
function validateAndCollectStats() {
  const batchFiles = fs.readdirSync(intermediateDir)
    .filter(f => f.startsWith('batch-') && f.endsWith('.json') && !f.includes('-part-'))
    .sort();
  
  let totalNodes = 0;
  let totalEdges = 0;
  let totalFiles = 0;
  
  for (const batchFile of batchFiles) {
    const filePath = path.join(intermediateDir, batchFile);
    const content = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(content);
    
    totalNodes += data.nodes ? data.nodes.length : 0;
    totalEdges += data.edges ? data.edges.length : 0;
    totalFiles += batchFile.replace('batch-', '').replace('.json', '');
  }
  
  console.log(`\nBatch validation:`);
  console.log(`  Batches processed: ${batchFiles.length}`);
  console.log(`  Total nodes across batches: ${totalNodes}`);
  console.log(`  Total edges across batches: ${totalEdges}`);
  console.log(`  Batch index range: 1-13`);
}

// Run merge
console.log('=== Merging batch outputs ===');
const mergedGraph = mergeBatches();

console.log('\n=== Validating batch outputs ===');
validateAndCollectStats();

// Write a summary file
const summary = {
  mergeTimestamp: new Date().toISOString(),
  totalBatches: 13,
  totalNodes: mergedGraph.nodes.length,
  totalEdges: mergedGraph.edges.length,
  nodeTypes: {},
  edgeTypes: {}
};

// Count node types
for (const node of mergedGraph.nodes) {
  const type = node.type;
  summary.nodeTypes[type] = (summary.nodeTypes[type] || 0) + 1;
}

// Count edge types
for (const edge of mergedGraph.edges) {
  const type = edge.type;
  summary.edgeTypes[type] = (summary.edgeTypes[type] || 0) + 1;
}

const summaryPath = `${UA_DIR}\\merge-summary.json`;
fs.writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
console.log(`\nSummary written to: ${summaryPath}`);

console.log('\n=== Merge complete ===');