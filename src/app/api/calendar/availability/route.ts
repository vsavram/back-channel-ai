// src/app/api/calendar/availability/route.ts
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
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const duration = parseInt(searchParams.get('duration') || '30');
    const userId = searchParams.get('userId') || session.user.id; // Allow checking other users' availability

    if (!date) {
      return NextResponse.json(
        { error: 'Date parameter required (ISO string format)' },
        { status: 400 }
      );
    }

    // Validate date format
    const targetDate = new Date(date);
    if (isNaN(targetDate.getTime())) {
      return NextResponse.json(
        { error: 'Invalid date format. Use ISO string format.' },
        { status: 400 }
      );
    }

    // If checking another user's availability, verify they have a mentor profile
    if (userId !== session.user.id) {
      const { prisma } = await import('@/lib/db');
      const mentorProfile = await prisma.mentorProfile.findUnique({
        where: { userId },
      });
      
      if (!mentorProfile) {
        return NextResponse.json(
          { error: 'User not found or not a mentor' },
          { status: 404 }
        );
      }
    }

    const slots = await calendarService.generateAvailabilitySlots(
      userId,
      targetDate,
      duration
    );

    return NextResponse.json({
      success: true,
      date: targetDate.toISOString(),
      slots: slots.map(slot => ({
        start: slot.start.toISOString(),
        end: slot.end.toISOString(),
        available: slot.available,
      })),
      totalSlots: slots.length,
      availableSlots: slots.filter(slot => slot.available).length,
    });
  } catch (error) {
    console.error('Availability fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch availability' },
      { status: 500 }
    );
  }
}