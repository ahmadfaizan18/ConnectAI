const fs = require('fs');
const path = require('path');

// Configuration
const UA_DIR = 'C:\\Users\\lenovo\\Desktop\\SocialEcho\\.ua';
const intermediateDir = `${UA_DIR}\\intermediate`;

// Phase 3: Assemble Review
// Read the assembled graph and review it
function assembleReview() {
  const graphPath = `${intermediateDir}\\knowledge-graph.json`;
  
  let graph;
  try {
    const content = fs.readFileSync(graphPath, 'utf8');
    graph = JSON.parse(content);
  } catch (e) {
    console.error(`Failed to read knowledge-graph.json: ${e.message}`);
    return;
  }
  
  console.log(`Reviewing assembled graph with ${graph.nodes.length} nodes and ${graph.edges.length} edges`);
  
  // Perform review analysis
  const review = {
    totalNodes: graph.nodes.length,
    totalEdges: graph.edges.length,
    nodeTypeBreakdown: {},
    edgeTypeBreakdown: {},
    potentialIssues: []
  };
  
  // Count node types
  for (const node of graph.nodes) {
    const type = node.type;
    review.nodeTypeBreakdown[type] = (review.nodeTypeBreakdown[type] || 0) + 1;
  }
  
  // Count edge types
  for (const edge of graph.edges) {
    const type = edge.type;
    review.edgeTypeBreakdown[type] = (review.edgeTypeBreakdown[type] || 0) + 1;
  }
  
  // Check for dangling edges (target node doesn't exist)
  const existingNodeIds = new Set(graph.nodes.map(n => n.id));
  let danglingCount = 0;
  for (const edge of graph.edges) {
    if (!existingNodeIds.has(edge.target)) {
      danglingCount++;
      review.potentialIssues.push({
        type: 'dangling_edge',
        message: `Edge ${edge.type} from ${edge.source} references non-existent target ${edge.target}`
      });
    }
  }
  review.danglingEdgeCount = danglingCount;
  
  // Check for duplicate node IDs
  const nodeIdCounts = {};
  for (const node of graph.nodes) {
    const id = node.id;
    nodeIdCounts[id] = (nodeIdCounts[id] || 0) + 1;
  }
  const duplicates = Object.keys(nodeIdCounts).filter(id => nodeIdCounts[id] > 1);
  if (duplicates.length > 0) {
    review.potentialIssues.push({
      type: 'duplicate_node_ids',
      message: `${duplicates.length} duplicate node IDs found`,
      details: duplicates.slice(0, 10) // first 10
    });
  }
  
  // Check for self-referencing edges
  const selfRefs = graph.edges.filter(edge => edge.source === edge.target);
  if (selfRefs.length > 0) {
    review.potentialIssues.push({
      type: 'self_referencing_edges',
      message: `${selfRefs.length} self-referencing edges found`
    });
  }
  
  // Write review output
  const reviewPath = `${intermediateDir}\\assemble-review.json`;
  fs.writeFileSync(reviewPath, JSON.stringify(review, null, 2));
  
  console.log(`\nAssemble review complete:`);
  console.log(`  Written to: ${reviewPath}`);
  console.log(`  Dangling edges: ${danglingCount}`);
  console.log(`  Duplicate node IDs: ${duplicates.length}`);
  console.log(`  Self-referencing edges: ${selfRefs.length}`);
  
  return review;
}

// Run assembly review
console.log('=== Phase 3: Assemble Review ===');
const review = assembleReview();

console.log('\n=== Phase 3 Complete ===');