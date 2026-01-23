import { NextRequest, NextResponse } from 'next/server';
import { eraAIManager as eraManager } from '@/services/eraAIManager';

export async function POST(req: NextRequest) {
  try {
    const { message, context } = await req.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Test context with sample data
    const testContext = {
      userId: context?.userId || 'test-user',
      name: context?.userName || 'Test Creator', // Match UserContext interface
      email: context?.userEmail || 'test@example.com',
      preferences: {
        language: 'en',
        notification_frequency: 'real-time',
        automation_level: 'basic'
      },
      chat_history: [],
      analytics_data: [],
      automation_settings: [],
      ...context
    };

    // Process message with ERA AI Manager
    const aiResponse = await eraManager.processQuery(message, testContext as any);

    return NextResponse.json({
      response: aiResponse.response,
      type: aiResponse.type,
      suggestions: aiResponse.suggestions,
      requiresEscalation: aiResponse.requiresEscalation,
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
      type: {
        category: 'general',
        complexity: 'simple',
        confidence: 0,
        requiresEscalation: false
      },
      suggestions: ['Try again', 'Contact support'],
      requiresEscalation: true,
      testMode: true,
      error: error instanceof Error ? error.message : 'Unknown error'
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
