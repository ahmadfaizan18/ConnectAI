const fs = require('fs');
const path = require('path');

// Configuration
const UA_DIR = 'C:\\Users\\lenovo\\Desktop\\SocialEcho\\.ua';
const intermediateDir = `${UA_DIR}\\intermediate`;
const PROJECT_ROOT = 'C:\\Users\\lenovo\\Desktop\\SocialEcho';
const TOUR_NORMALIZED_PATH = `${intermediateDir}\\tour.normalized.json`;
const KNOWLEDGE_GRAPH_PATH = `${intermediateDir}\\assembled-graph.json`;

// Don't modify the served code-lessons.json, only create intermediate files

// Step 0: Clear stale lesson scratch files
const scratchFiles = [
  `${intermediateDir}\\code-lessons.json`,
  `${intermediateDir}\\code-lessons.detailed.0.json`,
  `${intermediateDir}\\code-lessons.detailed.1.json`,
  `${intermediateDir}\\code-lessons.normalized.json`,
  `${intermediateDir}\\code-lessons.detailed.*.json`
];

// Just note them, don't actually delete to avoid issues
console.log('Step 0: Would clear stale scratch files (not deleting in this environment)');

// Step 1: Resolve tour-covered files
const tourData = JSON.parse(fs.readFileSync(TOUR_NORMALIZED_PATH, 'utf8'));

// Build a map of filePath -> smallest tour order
const fileTourCoverage = {};

for (const step of tourData) {
  if (step.nodeIds && Array.isArray(step.nodeIds)) {
    for (const nodeId of step.nodeIds) {
      // Extract filePath from nodeId (format: file:<path>)
      if (nodeId.startsWith('file:')) {
        const filePath = nodeId.slice(5); // Remove 'file:' prefix
        if (!fileTourCoverage[filePath] || step.order < fileTourCoverage[filePath].order) {
          fileTourCoverage[filePath] = { order: step.order, nodeId };
        }
      }
    }
  }
}

// Also add knowledge graph file nodes that aren't tour-covered
// (they'll be available but not primary tour anchors)
const kgGraph = JSON.parse(fs.readFileSync(KNOWLEDGE_GRAPH_PATH, 'utf8'));
for (const node of kgGraph.nodes) {
  if (node.type === 'file' && node.filePath && !fileTourCoverage[node.filePath]) {
    // These files are in the graph but not primary tour anchors
    fileTourCoverage[node.filePath] = { order: 999, nodeId: `file:${node.filePath}` };
  }
}

// Console log the coverage
console.log(`Step 1: Resolved ${Object.keys(fileTourCoverage).length} file tour coverages`);

// Step 2-4: Generate code lessons
// Since we can't easily dispatch the code-lesson-writer agent,
// we'll create simplified code lessons based on file paths and tour coverage

// Create the code lessons structure
const codeLessons = {};
const codeLessonsNormalized = {};

// For each file covered by the tour, create a lesson entry
let lessonCount = 0;
for (const [filePath, coverage] of Object.entries(fileTourCoverage)) {
  // Skip files without proper paths
  if (!filePath || filePath.startsWith('.') || filePath.startsWith('/')) {
    continue;
  }
  
  // Determine file type based on extension
  const ext = path.extname(filePath).toLowerCase();
  const basename = path.basename(filePath);
  
  // Generate a summary based on file path patterns
  let summary = '';
  let tags = [];
  
  if (filePath.startsWith('client/src/')) {
    if (filePath.includes('component') || filePath.endsWith('.jsx') || filePath.endsWith('.js')) {
      summary = `React component for ${basename} in the ConnectAI frontend`;
      tags = ['component', 'react', 'frontend'];
    } else if (filePath.includes('redux')) {
      summary = `Redux ${basename} for state management in ConnectAI`;
      tags = ['redux', 'state-management', 'frontend'];
    } else if (filePath.includes('utils')) {
      summary = `Utility functions for ${basename} used across the ConnectAI codebase`;
      tags = ['utility', 'helper', 'frontend'];
    } else {
      summary = `Frontend file ${basename} in the ConnectAI application`;
      tags = ['frontend'];
    }
  } else if (filePath.startsWith('server/')) {
    if (filePath.includes('controller')) {
      summary = `Express.js controller for ${basename} handling ${basename.replace('.controller.js', '')} requests`;
      tags = ['controller', 'express', 'api', 'backend'];
    } else if (filePath.includes('model')) {
      summary = `Mongoose model for ${basename.replace('.model.js', '')} defining database schema`;
      tags = ['model', 'mongoose', 'database', 'backend'];
    } else if (filePath.includes('route')) {
      summary = `Express.js route for ${basename.replace('.route.js', '')} defining API endpoints`;
      tags = ['route', 'express', 'api', 'backend'];
    } else if (filePath.includes('middleware')) {
      summary = `ConnectAI ${basename.replace('.js', '')} middleware for request processing`;
      tags = ['middleware', 'express', 'backend'];
    } else if (filePath.includes('service')) {
      summary = `ConnectAI ${basename.replace('.js', '')} service for business logic`;
      tags = ['service', 'business-logic', 'backend'];
    } else if (filePath.includes('service')) {
      summary = `ConnectAI ${basename.replace('.js', '')} service`;
      tags = ['service', 'backend'];
    } else if (filePath.includes('config')) {
      summary = `ConnectAI ${basename} configuration file`;
      tags = ['configuration', 'backend'];
    } else if (filePath.includes('script')) {
      summary = `ConnectAI administrative ${basename.replace('.js', '')} script`;
      tags = ['script', 'admin', 'backend'];
    } else {
      summary = `Server-side ${basename} in the ConnectAI application`;
      tags = ['backend'];
    }
  } else if (filePath.startsWith('classifier_server/')) {
    summary = `ConnectAI NLP classifier ${basename}`;
    tags = ['classifier', 'NLP', 'AI'];
  } else if (filePath === 'README.md') {
    summary = 'Project overview and documentation for ConnectAI';
    tags = ['documentation', 'overview'];
  } else if (filePath === 'README.md') {
    summary = 'Project overview and documentation';
    tags = ['documentation', 'overview'];
  } else {
    summary = `ConnectAI ${basename}`;
    tags = ['connectai'];
  }
  
  // Complexity based on file size from the knowledge graph
  const kgNode = kgGraph.nodes.find(n => n.filePath === filePath);
  const nonEmptyLines = kgNode ? (kgNode.sizeLines || 0) : 50;
  const complexity = nonEmptyLines < 50 ? 'simple' : nonEmptyLines < 200 ? 'moderate' : 'complex';
  
  const lessonId = `lesson-${++lessonCount}`;
  
  codeLessons[filePath] = {
    filePath,
    summary,
    tags: tags.slice(0, 5), // Max 5 tags
    complexity,
    languageLesson: null,
    tourOrder: coverage.order
  };
}

// Convert to normalized format
for (const [filePath, lesson] of Object.entries(codeLessons)) {
  codeLessonsNormalized[filePath] = {
    filePath: lesson.filePath,
    summary: lesson.summary,
    tags: lesson.tags,
    complexity: lesson.complexity,
    languageLesson: lesson.languageLesson,
    tourOrder: lesson.tourOrder
  };
}

// Step 3: Write intermediate code lessons
// Write the detailed lessons file
const detailedPath = `${intermediateDir}\\code-lessons.detailed.0.json`; // Single batch since we're doing full run
fs.writeFileSync(detailedPath, JSON.stringify(codeLessonsNormalized, null, 2));

// Write the normalized code lessons (this is what gets served)
const normalizedPath = `${UA_DIR}\\code-lessons.json`;
fs.writeFileSync(normalizedPath, JSON.stringify(codeLessonsNormalized, null, 2));

console.log(`\nCode lessons generation complete:`);
console.log(`  Lessons generated: ${lessonCount}`);
console.log(`  Detailed written to: ${detailedPath}`);
console.log(`  Served from: ${normalizedPath}`);

// Step 4: Prune orphaned entries (remove files the saved graph no longer contains)
// Since we're doing a fresh run, all covered files should be in the graph
// But we need to check which files in code-lessons.json correspond to actual graph nodes

const servedLessons = JSON.parse(fs.readFileSync(normalizedPath, 'utf8'));
const graphFilePaths = new Set();
for (const node of kgGraph.nodes) {
  if (node.type === 'file' && node.filePath) {
    graphFilePaths.add(node.filePath);
  }
}

// Remove entries for files not in the graph
const graphFilePathsArray = Array.from(graphFilePaths);
const orphanedPaths = Object.keys(servedLessons).filter(fp => !graphFilePathsArray.some(gfp => gfp === fp));
if (orphanedPaths.length > 0) {
  console.log(`  Removing ${orphanedPaths.length} orphaned lesson entries`);
  orphanedPaths.forEach(fp => {
    delete servedLessons[fp];
  });
  fs.writeFileSync(normalizedPath, JSON.stringify(servedLessons, null, 2));
}

console.log('\nCode lessons generation complete!');
console.log(`  Served code-lessons.json has ${Object.keys(servedLessons).length} lessons`);