// Temporary diagnostic: verify mongoose lowercase behavior
// Connect to DB and test username lookup

async function runDiagnostics() {
  const mongoose = require('mongoose');
  
  // Load env vars
  require('dotenv').config();
  const uri = process.env.MONGODB_URI;
  
  try {
    await mongoose.connect(uri, { 
      useNewUrlParser: true, 
      useUnifiedTopology: true 
    });
    
    console.log('Database connected:', mongoose.connection.db.databaseName);
    
    // Create test schema with lowercase: true
    const testSchema = new mongoose.Schema({
      username: { type: String, lowercase: true, required: true },
      password: { type: String, required: true }
    });
    
    const TestUser = mongoose.model('TestUser', testSchema);
    
    // Clean up any existing test data
    await TestUser.deleteMany({});
    
    // Test 1: Save username with uppercase
    console.log('\n--- Test 1: Save username with mixed case ---');
    const user1 = new TestUser({ username: 'MaryJane', password: 'test123' });
    await user1.save();
    console.log('Saved username:', user1.username, '(normalized by schema)');
    
    // Test 2: Query with original case
    console.log('\n--- Test 2: Query with original mixed case ---');
    const found1 = await TestUser.findOne({ username: 'MaryJane' });
    console.log('findOne({username: "MaryJane"}) result:', found1 ? 'FOUND' : 'NOT FOUND');
    if (found1) console.log('  Stored username:', found1.username);
    
    // Test 3: Query with lowercase
    console.log('\n--- Test 3: Query with lowercase ---');
    const found2 = await TestUser.findOne({ username: 'maryjane' });
    console.log('findOne({username: "maryjane"}) result:', found2 ? 'FOUND' : 'NOT FOUND');
    if (found2) console.log('  Stored username:', found2.username);
    
    // Test 4: Query with all lowercase input
    console.log('\n--- Test 4: Query with all lowercase input ---');
    const found3 = await TestUser.findOne({ username: 'maryjane' });
    console.log('findOne({username: "maryjane"}) result:', found3 ? 'FOUND' : 'NOT FOUND');
    if (found3) console.log('  Stored username:', found3.username);
    
    // Clean up
    await TestUser.deleteMany({});
    console.log('\n--- Cleanup complete ---');
    
  } catch (err) {
    console.error('Diagnostic error:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from database');
  }
}

runDiagnostics();