// src/app/api/calendar/integrations/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { CalendarIntegrationService } from '@/lib/calendarIntegration';

const calendarService = new CalendarIntegrationService();

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const integrations = await calendarService.getUserCalendarIntegrations(
      session.user.id
    );

    // Return only safe data (no access tokens)
    return NextResponse.json({
      success: true,
      integrations: integrations.map(integration => ({
        provider: integration.provider,
        email: integration.email,
        connected: integration.connected,
      }))
    });
  } catch (error) {
    console.error('Integrations fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch calendar integrations' },
      { status: 500 }
    );
  }
}