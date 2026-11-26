const fs = require('fs');
const d = JSON.parse(fs.readFileSync('C:\\Users\\lenovo\\Desktop\\SocialEcho\\.ua\\intermediate\\knowledge-graph.json', 'utf8'));
// Print first 20 file node IDs
console.log('Sample file node IDs:');
d.nodes.filter(n => n.type === 'file').slice(0, 20).forEach(n => console.log('  ', n.id));
console.log('\\nSample function node IDs:');
d.nodes.filter(n => n.type === 'function').slice(0, 10).forEach(n => console.log('  ', n.id));
console.log('\\nSample config node IDs:');
d.nodes.filter(n => n.type === 'config').forEach(n => console.log('  ', n.id));
console.log('\\nSample service node IDs:');
d.nodes.filter(n => n.type === 'service').forEach(n => console.log('  ', n.id));
console.log('\\nSample document node IDs:');
d.nodes.filter(n => n.type === 'document').forEach(n => console.log('  ', n.id));
console.log('\\nSample table node IDs:');
d.nodes.filter(n => n.type === 'table').forEach(n => console.log('  ', n.id));