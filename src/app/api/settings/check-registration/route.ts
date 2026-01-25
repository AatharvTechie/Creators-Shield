import { NextResponse } from 'next/server';

// GET - Check if registrations are allowed
export async function GET() {
  try {
    return NextResponse.json({
      allowRegistrations: false,
      message: 'Registration is temporarily disabled because the project is currently in the building process. This ensures we provide you with the best possible experience once we fully launch. Please check back later or contact our support team at creatorsshieldcommunity@gmail.com if you need immediate assistance.'
    });
  } catch (error) {
    console.error('Error checking registration status:', error);
    return NextResponse.json({
      allowRegistrations: false,
      message: 'Registration is temporarily disabled because the project is currently in the building process.'
    });
  }
} 