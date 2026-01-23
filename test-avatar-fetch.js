// test-avatar-fetch.js
// Test script to verify YouTube avatar fetching quality

const { getChannelStats } = require('./src/lib/services/youtube-service');

async function testAvatars() {
  const channels = [
    { id: 'UCX6OQ3DkcsbYNE6H8uQQuVA', name: 'MrBeast' },
    { id: 'UCq-Fj5jknLsUf-MWSy4_brA', name: 'T-Series' }
  ];
  for (const ch of channels) {
    const stats = await getChannelStats(ch.id);
    console.log(`Channel: ${ch.name}`);
    console.log('Avatar URL:', stats.avatar);
    if (stats.avatar && (stats.avatar.includes('hqdefault') || stats.avatar.includes('maxresdefault'))) {
      console.log('✅ High-quality avatar fetched');
    } else {
      console.log('❌ Avatar quality may be low');
    }
    console.log('---');
  }
}

testAvatars();
