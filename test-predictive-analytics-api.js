// test-predictive-analytics-api.js
// Test script for Predictive Analytics API

const fetch = require('node-fetch');

async function testPredictiveAnalytics(email, plan, channelId) {
  const res = await fetch('http://localhost:3000/api/predictive-analytics', {
    headers: {
      'x-user-email': email,
      'x-user-plan': plan,
      'x-channel-id': channelId
    }
  });
  const data = await res.json();
  console.log('Status:', res.status);
  console.log('Response:', data);
  if (res.ok) {
    if (data.riskResults && data.riskResults.length === 5) {
      console.log('✅ Returns exactly 5 videos for predictive analytics');
    } else {
      console.log('❌ Incorrect number of videos');
    }
    // Add more checks as needed
  } else {
    console.log('❌ API error:', data.error);
  }
}

// Example usage:
testPredictiveAnalytics('test@example.com', 'free', 'UCX6OQ3DkcsbYNE6H8uQQuVA');
