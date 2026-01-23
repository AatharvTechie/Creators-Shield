import { NextRequest, NextResponse } from 'next/server';
import eraManager from '@/services/eraAIManager';

export async function POST(req: NextRequest) {
  try {
    const { message, context } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Test context with sample data
    const testContext = {
      userId: context?.userId || 'test-user',
      userName: context?.userName || 'Test Creator',
      userPlan: context?.userPlan || 'premium',
      analytics: {
        totalViews: 125000,
        monthlyViews: 45000,
        engagementRate: 8.5,
        topContent: 'How to Create Viral Content'
      },
      earnings: {
        thisMonth: 2500,
        lastMonth: 2100,
        growth: 19,
        nextPayout: 'Dec 15, 2024'
      },
      copyright: {
        activeScans: 5,
        issuesFound: 2,
        resolved: 8
      },
      strategy: {
        bestTime: '6:00 PM',
        trendingTopics: ['AI Tools', 'Content Creation', 'Social Media Tips'],
        gaps: 'Long-form tutorials',
        competitors: 'Available'
      }
    };

    // Process message with ERA AI Manager
    const aiResponse = await eraManager.processMessage(message, testContext);

    return NextResponse.json({
      response: aiResponse.response,
      metadata: aiResponse.metadata,
      testMode: true,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Test Chat Error:', error);
    
    // Fallback response
    const fallbackResponse = {
      response: `I'm ERA, your AI Account Manager! I can help you with:

📊 **Analytics & Performance** - View your content performance metrics
💰 **Earnings & Revenue** - Track your income and growth
🎯 **Content Strategy** - Get personalized content recommendations  
🛡️ **Copyright Protection** - Monitor and protect your content
📅 **Content Calendar** - Plan your upload schedule
⚙️ **Account Settings** - Manage your platform preferences

What would you like help with today?`,
      metadata: {
        intent: 'welcome',
        confidence: 0.9,
        actions: ['Analytics', 'Earnings', 'Content Strategy', 'Copyright'],
        suggestions: ['Try asking: "Show me my analytics"'],
        testMode: true,
        error: error.message
      }
    };

    return NextResponse.json(fallbackResponse);
  }
}

export async function GET(req: NextRequest) {
  return NextResponse.json({
    status: 'ERA AI Test Chat Endpoint Active',
    version: '1.0.0',
    capabilities: [
      'Analytics Queries',
      'Earnings Analysis', 
      'Content Strategy',
      'Copyright Protection',
      'General Account Management'
    ],
    testQueries: [
      'Show me my analytics',
      'What are my earnings?',
      'Help with copyright protection',
      'Generate content calendar',
      'Hello ERA'
    ]
  });
}
