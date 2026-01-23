import { NextRequest, NextResponse } from 'next/server';
import { eraAIManager, UserContext } from '@/services/eraAIManager';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;
    const userName = formData.get('userName') as string;
    const userEmail = formData.get('userEmail') as string;
    const preferences = formData.get('preferences') as string;

    // Validate required fields
    if (!file || !userId || !userName || !userEmail) {
      return NextResponse.json(
        { error: 'Missing required fields: file, userId, userName, userEmail' },
        { status: 400 }
      );
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size too large. Maximum size is 10MB.' },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/gif',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Please upload PDF, DOC, DOCX, TXT, or image files.' },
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

    // Analyze file
    const result = await eraAIManager.analyzeFile(file, userContext);

    // Return response
    return NextResponse.json({
      success: true,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      analysis: result.analysis,
      insights: result.insights,
      recommendations: result.recommendations,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error in file analysis API:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: 'I encountered an error analyzing your file. Please try again with a different file.'
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'File analysis endpoint',
    supportedTypes: [
      'PDF documents',
      'Word documents (DOC, DOCX)',
      'Text files (TXT)',
      'Images (JPEG, PNG, GIF, WebP)'
    ],
    maxSize: '10MB',
    usage: 'POST multipart/form-data with file, userId, userName, userEmail fields'
  });
}