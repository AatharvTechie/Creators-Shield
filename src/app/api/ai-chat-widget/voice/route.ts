import { NextRequest, NextResponse } from 'next/server';
import { eraAIManager, UserContext } from '@/services/eraAIManager';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;
    const userId = formData.get('userId') as string;
    const userName = formData.get('userName') as string;
    const userEmail = formData.get('userEmail') as string;
    const preferences = formData.get('preferences') as string;

    // Validate required fields
    if (!audioFile || !userId || !userName || !userEmail) {
      return NextResponse.json(
        { error: 'Missing required fields: audio, userId, userName, userEmail' },
        { status: 400 }
      );
    }

    // Validate audio file
    if (!audioFile.type.startsWith('audio/')) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload an audio file.' },
        { status: 400 }
      );
    }

    // Create user context
    let parsedPreferences;
    try {
      parsedPreferences = preferences && preferences.trim() ? JSON.parse(preferences) : null;
    } catch (error) {
      console.warn('Failed to parse preferences, using defaults:', error);
      parsedPreferences = null;
    }

    const userContext: UserContext = {
      userId,
      name: userName,
      email: userEmail,
      preferences: parsedPreferences || {
        language: 'en',
        notification_frequency: 'real-time',
        automation_level: 'basic'
      },
      chat_history: [],
      analytics_data: [],
      automation_settings: []
    };

    // Convert file to blob
    const audioBuffer = await audioFile.arrayBuffer();
    const audioBlob = new Blob([audioBuffer], { type: audioFile.type });

    // Process voice command
    const result = await eraAIManager.processVoiceCommand(audioBlob, userContext);

    // Return response
    return NextResponse.json({
      success: true,
      transcript: result.transcript,
      response: result.response,
      suggestions: result.suggestions,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error in voice API:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'I had trouble processing your voice command. Please try again or type your question.'
      },
      { status: 500 }
    );
  }
}