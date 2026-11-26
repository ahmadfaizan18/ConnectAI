const fs = require('fs');
const path = require('path');

// Configuration
const UA_DIR = 'C:\\Users\\lenovo\\Desktop\\SocialEcho\\.ua';
const intermediateDir = `${UA_DIR}\\intermediate`;
const PROJECT_ROOT = 'C:\\Users\\lenovo\\Desktop\\SocialEcho';

// Phase 4: Architecture identification
function identifyArchitecture() {
  const graphPath = `${intermediateDir}\\knowledge-graph.json`;
  
  let graph;
  try {
    const content = fs.readFileSync(graphPath, 'utf8');
    graph = JSON.parse(content);
  } catch (e) {
    console.error(`Failed to read knowledge-graph.json: ${e.message}`);
    return;
  }
  
  console.log(`Identifying architectural layers for project: ConnectAI`);
  
  // Analyze nodes by their tags and file paths to determine layers
  const layers = [];
  
  // Categorize nodes into architectural layers based on their characteristics
  const codeFiles = [];
  const configFiles = [];
  const documentFiles = [];
  const serviceFiles = [];
  const dataFiles = [];
  const infraFiles = [];
  
  for (const node of graph.nodes) {
    const tags = node.tags || [];
    const filePath = node.filePath || '';
    const type = node.type;
    
    // Code layer: entry points, components, utilities, API handlers
    if (type === 'file' || type === 'function' || type === 'class') {
      const isEntryPoint = tags.includes('entry-point');
      const isUtility = tags.includes('utility');
      const isApiHandler = tags.includes('api-handler') || tags.includes('handler');
      const isComponent = tags.includes('component');
      const isService = tags.includes('service');
      
      if (isEntryPoint || (filePath && filePath.includes('index.'))) {
        codeFiles.push(node);
      } else if (isUtility || isApiHandler) {
        codeFiles.push(node);
      } else if (isComponent) {
        codeFiles.push(node);
      }
    }
    
    // Config layer: configuration files
    if (type === 'config') {
      configFiles.push(node);
    }
    
    // Document layer: README, docs
    if (type === 'document') {
      documentFiles.push(node);
    }
    
    // Service layer: Dockerfiles, deployment configs
    if (type === 'service') {
      serviceFiles.push(node);
    }
    
    // Data layer: tables, schemas
    if (type === 'table' || type === 'schema') {
      dataFiles.push(node);
    }
    
    // Infra layer: Dockerfiles, K8s, Terraform
    if (type === 'service' && tags.includes('infrastructure')) {
      infraFiles.push(node);
    }
  }
  }
  
  // Define architectural layers based on analysis
  // Layer 1: Presentation/UI - frontend components, entry points
  const presentationLayer = {
    id: 'layer:presentation',
    name: 'Presentation Layer',
    description: 'Frontend React components, UI elements, and client-side logic',
    nodeIds: codeFiles
      .filter(n => n.tags && n.tags.includes('entry-point') || (n.filePath && n.filePath.startsWith('client/')))
      .map(n => n.id)
  };
  
  // Layer 2: API Layer - backend endpoints, services
  const apiLayer = {
    id: 'layer:api',
    name: 'API Layer',
    description: 'Express.js REST controllers, services, and API handlers',
    nodeIds: codeFiles
      .filter(n => n.filePath && n.filePath.startsWith('server/') || 
                   (n.tags && (n.tags.includes('api-handler') || n.tags.includes('service'))))
      .map(n => n.id)
  };
  
  // Layer 3: Data Layer - databases, tables, schemas
  const dataLayer = {
    id: 'layer:data',
    name: 'Data Layer',
    description: 'MongoDB schemas, tables, and data models',
    nodeIds: dataFiles.map(n => n.id)
  };
  
  // Layer 4: Infrastructure Layer - Docker, deployment, CI/CD
  const infraLayer = {
    id: 'layer:infra',
    name: 'Infrastructure Layer',
    description: 'Docker configurations, deployment pipelines, and infrastructure as code',
    nodeIds: [...serviceFiles, ...infraFiles].map(n => n.id)
  };
  
  // Layer 5: Configuration Layer - app settings, environment configs
  const configLayer = {
    id: 'layer:config',
    name: 'Configuration Layer',
    description: 'Application configuration, environment settings, and build configs',
    nodeIds: configFiles.map(n => n.id)
  };
  
  // Layer 6: Documentation Layer - README, guides, references
  const docsLayer = {
    id: 'layer:docs',
    name: 'Documentation Layer',
    description: 'Project documentation, README, API guides, and references',
    nodeIds: documentFiles.map(n => n.id)
  };
  
  layers.push(presentationLayer, apiLayer, dataLayer, infraLayer, configLayer, docsLayer);
  
  // Write layers output
  const layersPath = `${intermediateDir}\\layers.json`;
  fs.writeFileSync(layersPath, JSON.stringify(layers, null, 2));
  
  console.log(`\nArchitecture identification complete:`);
  console.log(`  Written to: ${layersPath}`);
  console.log(`  Layers: ${layers.length}`);
  
  // Print layer summary
  layers.forEach((layer, i) => {
    const relevantNodes = graph.nodes.filter(n => layer.nodeIds.includes(n.id));
    console.log(`  Layer ${i+1}: ${layer.name} - ${relevantNodes.length} nodes`);
  });
  
  return layers;
}

// Run architecture identification
console.log('=== Phase 4: Architecture Identification ===');
const layers = identifyArchitecture();

console.log('\n=== Phase 4 Complete ===');