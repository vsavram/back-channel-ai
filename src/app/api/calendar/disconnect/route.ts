// src/app/api/calendar/disconnect/route.ts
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
    const { provider } = await request.json();
    
    if (!provider || !['google', 'outlook'].includes(provider)) {
      return NextResponse.json(
        { error: 'Valid provider (google or outlook) is required' },
        { status: 400 }
      );
    }
    
    await calendarService.disconnectCalendar(session.user.id, provider);

    return NextResponse.json({
      success: true,
      message: `${provider.charAt(0).toUpperCase() + provider.slice(1)} Calendar disconnected successfully`
    });
  } catch (error) {
    console.error('Calendar disconnection error:', error);
    return NextResponse.json(
      { error: 'Failed to disconnect calendar' },
      { status: 500 }
    );
  }
}