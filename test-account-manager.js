const fetch = require('node-fetch');
const fs = require('fs');

// Test Account Manager AI Bot Functionality
async function testAccountManager() {
  console.log('🔍 Testing Account Manager AI Bot...\n');
  
  // Test 1: Check API endpoint availability
  console.log('📡 Testing API Endpoint...');
  try {
    const response = await fetch('http://localhost:3000/api/ai-chat-widget/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token'
      },
      body: JSON.stringify({
        message: 'Hello ERA, show me my analytics',
        context: {
          userId: 'test-user',
          userName: 'Test User',
          userPlan: 'premium'
        }
      })
    });
    
    console.log(`Status: ${response.status}`);
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ API Response received');
      console.log('Response:', data.response?.substring(0, 100) + '...');
      console.log('Metadata:', data.metadata);
    } else {
      const error = await response.text();
      console.log('❌ API Error:', error);
    }
  } catch (error) {
    console.log('❌ Network Error:', error.message);
  }
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // Test 2: Check ERA AI Manager Service
  console.log('🤖 Testing ERA AI Manager Service...');
  try {
    // Import ERA Manager
    const eraManager = require('./src/services/eraAIManager.ts');
    console.log('✅ ERA Manager imported successfully');
    
    // Test different queries
    const testQueries = [
      'Show me my analytics',
      'What are the trending topics?',
      'Help me with copyright protection',
      'Generate content calendar'
    ];
    
    for (const query of testQueries) {
      console.log(`\n🔍 Testing Query: "${query}"`);
      try {
        const response = await eraManager.processMessage(query, {
          userId: 'test-user',
          userName: 'Test User',
          userPlan: 'premium'
        });
        
        console.log('✅ Response generated');
        console.log('Intent:', response.metadata.intent);
        console.log('Confidence:', response.metadata.confidence);
        console.log('Actions:', response.metadata.actions);
      } catch (error) {
        console.log('❌ Query Error:', error.message);
      }
    }
    
  } catch (error) {
    console.log('❌ ERA Manager Error:', error.message);
  }
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // Test 3: Check File Structure
  console.log('📁 Checking File Structure...');
  const requiredFiles = [
    'src/services/eraAIManager.ts',
    'src/components/era-chat-widget/ProfessionalChatWidget.tsx',
    'src/components/era-chat-widget/VoiceCommand.tsx',
    'src/components/era-chat-widget/DashboardChatWrapper.tsx',
    'src/app/api/ai-chat-widget/chat/route.ts'
  ];
  
  requiredFiles.forEach(file => {
    if (fs.existsSync(file)) {
      console.log('✅', file);
    } else {
      console.log('❌', file, '- NOT FOUND');
    }
  });
  
  console.log('\n' + '='.repeat(50) + '\n');
  
  // Test 4: Environment Check
  console.log('🔧 Environment Check...');
  console.log('Node Version:', process.version);
  
  // Check package.json dependencies
  try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const requiredDeps = ['openai', 'mongoose', 'next'];
    
    requiredDeps.forEach(dep => {
      if (packageJson.dependencies[dep] || packageJson.devDependencies[dep]) {
        console.log('✅', dep, '- installed');
      } else {
        console.log('❌', dep, '- MISSING');
      }
    });
  } catch (error) {
    console.log('❌ Package.json Error:', error.message);
  }
}

// Run the test
testAccountManager().then(() => {
  console.log('\n🎯 Test Complete! Check the results above for issues.\n');
}).catch(error => {
  console.error('💥 Test Failed:', error);
});
