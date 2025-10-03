// src/lib/calendarIntegration.ts

import { google } from 'googleapis';
import { prisma } from './db';

export interface CalendarEvent {
  id: string;
  summary: string;
  start: Date;
  end: Date;
  busy: boolean;
}

export interface CalendarIntegration {
  provider: 'google' | 'outlook';
  accessToken: string;
  refreshToken: string;
  email: string;
  connected: boolean;
}

export class CalendarIntegrationService {
  
  async connectGoogleCalendar(userId: string, authCode: string): Promise<CalendarIntegration> {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      `${process.env.NEXT_PUBLIC_URL}/api/auth/google/callback`
    );

    try {
      const { tokens } = await oauth2Client.getAccessToken(authCode);
      
      if (!tokens.access_token) {
        throw new Error('Failed to get access token from Google');
      }

      oauth2Client.setCredentials(tokens);

      const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
      const userInfo = await oauth2.userinfo.get();

      if (!userInfo.data.email) {
        throw new Error('Failed to get user email from Google');
      }

      await prisma.calendarIntegration.upsert({
        where: { userId_provider: { userId, provider: 'google' } },
        update: {
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token || '',
          email: userInfo.data.email,
          connected: true,
          updatedAt: new Date(),
        },
        create: {
          userId,
          provider: 'google',
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token || '',
          email: userInfo.data.email,
          connected: true,
        },
      });

      return {
        provider: 'google',
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token || '',
        email: userInfo.data.email,
        connected: true,
      };
    } catch (error) {
      console.error('Error connecting Google Calendar:', error);
      throw new Error('Failed to connect Google Calendar');
    }
  }

  async connectOutlookCalendar(userId: string, authCode: string): Promise<CalendarIntegration> {
    const clientId = process.env.MICROSOFT_CLIENT_ID;
    const clientSecret = process.env.MICROSOFT_CLIENT_SECRET;
    const redirectUri = `${process.env.NEXT_PUBLIC_URL}/api/auth/microsoft/callback`;

    if (!clientId || !clientSecret) {
      throw new Error('Microsoft OAuth credentials not configured');
    }

    try {
      const tokenResponse = await fetch('https://login.microsoftonline.com/common/oauth2/v2.0/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          code: authCode,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code',
          scope: 'https://graph.microsoft.com/calendars.read https://graph.microsoft.com/user.read',
        }),
      });

      const tokens = await tokenResponse.json();

      if (!tokenResponse.ok) {
        throw new Error(`Microsoft OAuth error: ${tokens.error_description || 'Unknown error'}`);
      }

      if (!tokens.access_token) {
        throw new Error('Failed to get access token from Microsoft');
      }

      const userResponse = await fetch('https://graph.microsoft.com/v1.0/me', {
        headers: {
          'Authorization': `Bearer ${tokens.access_token}`,
        },
      });

      if (!userResponse.ok) {
        throw new Error('Failed to get user info from Microsoft Graph');
      }

      const userInfo = await userResponse.json();
      const email = userInfo.mail || userInfo.userPrincipalName;

      if (!email) {
        throw new Error('Failed to get user email from Microsoft');
      }

      await prisma.calendarIntegration.upsert({
        where: { userId_provider: { userId, provider: 'outlook' } },
        update: {
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token || '',
          email: email,
          connected: true,
          updatedAt: new Date(),
        },
        create: {
          userId,
          provider: 'outlook',
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token || '',
          email: email,
          connected: true,
        },
      });

      return {
        provider: 'outlook',
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token || '',
        email: email,
        connected: true,
      };
    } catch (error) {
      console.error('Error connecting Outlook Calendar:', error);
      throw new Error('Failed to connect Outlook Calendar');
    }
  }

  async getUserAvailability(
    userId: string, 
    startDate: Date, 
    endDate: Date
  ): Promise<CalendarEvent[]> {
    try {
      const integrations = await prisma.calendarIntegration.findMany({
        where: { userId, connected: true },
      });

      const allEvents: CalendarEvent[] = [];

      for (const integration of integrations) {
        try {
          if (integration.provider === 'google') {
            const googleEvents = await this.getGoogleCalendarEvents(
              integration.accessToken,
              integration.refreshToken,
              startDate,
              endDate
            );
            allEvents.push(...googleEvents);
          } else if (integration.provider === 'outlook') {
            const outlookEvents = await this.getOutlookCalendarEvents(
              integration.accessToken,
              startDate,
              endDate
            );
            allEvents.push(...outlookEvents);
          }
        } catch (error) {
          console.error(`Error fetching ${integration.provider} events:`, error);
          // Continue with other integrations if one fails
        }
      }

      return allEvents;
    } catch (error) {
      console.error('Error getting user availability:', error);
      return []; // Return empty array instead of throwing
    }
  }

  private async getGoogleCalendarEvents(
    accessToken: string,
    refreshToken: string,
    startDate: Date,
    endDate: Date
  ): Promise<CalendarEvent[]> {
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET
    );

    oauth2Client.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    try {
      const response = await calendar.events.list({
        calendarId: 'primary',
        timeMin: startDate.toISOString(),
        timeMax: endDate.toISOString(),
        singleEvents: true,
        orderBy: 'startTime',
      });

      return (response.data.items || [])
        .filter(event => event.start && event.end)
        .map(event => ({
          id: event.id!,
          summary: event.summary || 'Busy',
          start: new Date(event.start!.dateTime || event.start!.date!),
          end: new Date(event.end!.dateTime || event.end!.date!),
          busy: event.transparency !== 'transparent',
        }));
    } catch (error) {
      console.error('Error fetching Google Calendar events:', error);
      // If refresh token expired, mark as disconnected
      if (error instanceof Error && error.message.includes('invalid_grant')) {
        await this.markIntegrationDisconnected(accessToken, 'google');
      }
      return [];
    }
  }

  private async getOutlookCalendarEvents(
    accessToken: string,
    startDate: Date,
    endDate: Date
  ): Promise<CalendarEvent[]> {
    try {
      const response = await fetch(
        `https://graph.microsoft.com/v1.0/me/calendar/events?$filter=start/dateTime ge '${startDate.toISOString()}' and end/dateTime le '${endDate.toISOString()}'&$orderby=start/dateTime`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Outlook API error: ${response.status}`);
      }

      const data = await response.json();

      return (data.value || [])
        .filter((event: any) => event.start && event.end)
        .map((event: any) => ({
          id: event.id,
          summary: event.subject || 'Busy',
          start: new Date(event.start.dateTime),
          end: new Date(event.end.dateTime),
          busy: event.showAs !== 'free',
        }));
    } catch (error) {
      console.error('Error fetching Outlook Calendar events:', error);
      return [];
    }
  }

  private async markIntegrationDisconnected(accessToken: string, provider: string): Promise<void> {
    try {
      await prisma.calendarIntegration.updateMany({
        where: { accessToken, provider },
        data: { connected: false },
      });
    } catch (error) {
      console.error('Error marking integration as disconnected:', error);
    }
  }

  async disconnectCalendar(userId: string, provider: 'google' | 'outlook'): Promise<void> {
    await prisma.calendarIntegration.updateMany({
      where: { userId, provider },
      data: {
        connected: false,
        accessToken: '',
        refreshToken: '',
        updatedAt: new Date(),
      },
    });
  }

  async getUserCalendarIntegrations(userId: string): Promise<CalendarIntegration[]> {
    const integrations = await prisma.calendarIntegration.findMany({
      where: { userId },
    });

    return integrations.map(integration => ({
      provider: integration.provider as 'google' | 'outlook',
      accessToken: integration.accessToken,
      refreshToken: integration.refreshToken,
      email: integration.email,
      connected: integration.connected,
    }));
  }

  async generateAvailabilitySlots(
    userId: string,
    date: Date,
    slotDuration: number = 30
  ): Promise<{ start: Date; end: Date; available: boolean }[]> {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(9, 0, 0, 0); // 9 AM start

      const endOfDay = new Date(date);
      endOfDay.setHours(17, 0, 0, 0); // 5 PM end

      // Get all calendar events for the day
      const events = await this.getUserAvailability(userId, startOfDay, endOfDay);

      // Get existing bookings for the day
      const existingBookings = await prisma.booking.findMany({
        where: {
          mentorId: userId,
          scheduledAt: {
            gte: startOfDay,
            lt: endOfDay,
          },
          status: {
            in: ['PENDING', 'ACCEPTED'],
          },
        },
      });

      const slots = [];
      const current = new Date(startOfDay);

      while (current < endOfDay) {
        const slotEnd = new Date(current);
        slotEnd.setMinutes(slotEnd.getMinutes() + slotDuration);

        // Check if this slot conflicts with calendar events
        const hasCalendarConflict = events.some(event => 
          event.busy && (
            (current >= event.start && current < event.end) ||
            (slotEnd > event.start && slotEnd <= event.end) ||
            (current <= event.start && slotEnd >= event.end)
          )
        );

        // Check if this slot conflicts with existing bookings
        const hasBookingConflict = existingBookings.some(booking => {
          const bookingEnd = new Date(booking.scheduledAt);
          bookingEnd.setMinutes(bookingEnd.getMinutes() + booking.duration);
          
          return (
            (current >= booking.scheduledAt && current < bookingEnd) ||
            (slotEnd > booking.scheduledAt && slotEnd <= bookingEnd) ||
            (current <= booking.scheduledAt && slotEnd >= bookingEnd)
          );
        });

        slots.push({
          start: new Date(current),
          end: new Date(slotEnd),
          available: !hasCalendarConflict && !hasBookingConflict,
        });

        current.setMinutes(current.getMinutes() + slotDuration);
      }

      return slots;
    } catch (error) {
      console.error('Error generating availability slots:', error);
      return [];
    }
  }
}