// src/app/api/calendar/connect/google/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { CalendarIntegrationService } from '@/lib/calendarIntegration';

const calendarService = new CalendarIntegrationService();

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { code } = await request.json();
    
    if (!code) {
      return NextResponse.json(
        { error: 'Authorization code is required' },
        { status: 400 }
      );
    }
    
    const integration = await calendarService.connectGoogleCalendar(
      session.user.id, 
      code
    );

    return NextResponse.json({
      success: true,
      integration: {
        provider: integration.provider,
        email: integration.email,
        connected: integration.connected,
      },
      message: 'Google Calendar connected successfully'
    });
  } catch (error) {
    console.error('Google Calendar connection error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to connect Google Calendar',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}