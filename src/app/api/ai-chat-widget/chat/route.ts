import { NextRequest, NextResponse } from 'next/server';
import { eraAIManager, UserContext } from '@/services/eraAIManager';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, userId, userName, userEmail, preferences } = body;

    // Validate required fields
    if (!message || !userId || !userName || !userEmail) {
      return NextResponse.json(
        { error: 'Missing required fields: message, userId, userName, userEmail' },
        { status: 400 }
      );
    }

    // Create user context
    const userContext: UserContext = {
      userId,
      name: userName,
      email: userEmail,
      preferences: preferences || {
        language: 'en',
        notification_frequency: 'real-time',
        automation_level: 'basic'
      },
      chat_history: [],
      analytics_data: [],
      automation_settings: []
    };

    // Process the query
    const result = await eraAIManager.processQuery(message, userContext);

    // Return response
    return NextResponse.json({
      success: true,
      response: result.response,
      type: result.type,
      suggestions: result.suggestions,
      requiresEscalation: result.requiresEscalation,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error in chat API:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'I apologize, but I encountered an error processing your request. Please try again.'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId parameter' },
        { status: 400 }
      );
    }

    // Get chat history
    const chatHistory = await eraAIManager.getContext(userId);

    return NextResponse.json({
      success: true,
      chatHistory,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error getting chat history:', error);
    
    return NextResponse.json(
      { error: 'Failed to retrieve chat history' },
      { status: 500 }
    );
  }
}