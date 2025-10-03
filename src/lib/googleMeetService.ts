import { google } from 'googleapis';

export interface MeetingDetails {
  eventId: string;
  meetingUrl: string;
  meetingId: string;
  title: string;
  startTime: Date;
  endTime: Date;
  attendees: string[];
}

export class GoogleMeetService {
  private auth: any;
  private calendar: any;

  constructor() {
    this.auth = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      `${process.env.NEXT_PUBLIC_URL}/api/auth/google/callback`
    );

    // Set the refresh token (you'll need to obtain this once)
    this.auth.setCredentials({
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
    });

    this.calendar = google.calendar({ version: 'v3', auth: this.auth });
  }

  async createMeeting(details: {
    title: string;
    startTime: Date;
    duration: number; // in minutes
    attendeeEmails: string[];
    description?: string;
  }): Promise<MeetingDetails> {
    const endTime = new Date(details.startTime);
    endTime.setMinutes(endTime.getMinutes() + details.duration);

    const event = {
      summary: details.title,
      description: details.description || 'Mentorship session via Google Meet',
      start: {
        dateTime: details.startTime.toISOString(),
        timeZone: 'America/New_York',
      },
      end: {
        dateTime: endTime.toISOString(),
        timeZone: 'America/New_York',
      },
      attendees: details.attendeeEmails.map(email => ({ 
        email,
        responseStatus: 'needsAction'
      })),
      conferenceData: {
        createRequest: {
          requestId: `meeting-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          conferenceSolutionKey: {
            type: 'hangoutsMeet'
          }
        }
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 24 * 60 }, // 24 hours before
          { method: 'popup', minutes: 15 }, // 15 minutes before
          { method: 'popup', minutes: 5 }, // 5 minutes before
        ],
      },
      guestsCanModify: false,
      guestsCanInviteOthers: false,
      guestsCanSeeOtherGuests: true,
    };

    try {
      const response = await this.calendar.events.insert({
        calendarId: 'primary',
        resource: event,
        conferenceDataVersion: 1,
        sendUpdates: 'all', // This sends Google Calendar invites automatically
      });

      const meetingUrl = response.data.conferenceData?.entryPoints?.find(
        (entry: any) => entry.entryPointType === 'video'
      )?.uri || '';

      const meetingId = response.data.conferenceData?.conferenceId || '';

      return {
        eventId: response.data.id!,
        meetingUrl,
        meetingId,
        title: details.title,
        startTime: details.startTime,
        endTime,
        attendees: details.attendeeEmails,
      };
    } catch (error) {
      console.error('Error creating Google Meet:', error);
      throw new Error('Failed to create Google Meet meeting');
    }
  }

  async updateMeeting(eventId: string, updates: {
    startTime?: Date;
    duration?: number;
    attendeeEmails?: string[];
  }): Promise<MeetingDetails> {
    try {
      const event = await this.calendar.events.get({
        calendarId: 'primary',
        eventId,
      });

      const updateData: any = {};

      if (updates.startTime || updates.duration) {
        const startTime = updates.startTime || new Date(event.data.start.dateTime);
        const duration = updates.duration || 
          (new Date(event.data.end.dateTime).getTime() - new Date(event.data.start.dateTime).getTime()) / (1000 * 60);
        
        const endTime = new Date(startTime);
        endTime.setMinutes(endTime.getMinutes() + duration);

        updateData.start = {
          dateTime: startTime.toISOString(),
          timeZone: 'America/New_York',
        };
        updateData.end = {
          dateTime: endTime.toISOString(),
          timeZone: 'America/New_York',
        };
      }

      if (updates.attendeeEmails) {
        updateData.attendees = updates.attendeeEmails.map(email => ({ 
          email,
          responseStatus: 'needsAction'
        }));
      }

      const response = await this.calendar.events.update({
        calendarId: 'primary',
        eventId,
        resource: updateData,
        sendUpdates: 'all',
      });

      const meetingUrl = response.data.conferenceData?.entryPoints?.find(
        (entry: any) => entry.entryPointType === 'video'
      )?.uri || '';

      return {
        eventId: response.data.id!,
        meetingUrl,
        meetingId: response.data.conferenceData?.conferenceId || '',
        title: response.data.summary!,
        startTime: new Date(response.data.start.dateTime),
        endTime: new Date(response.data.end.dateTime),
        attendees: response.data.attendees?.map((a: any) => a.email) || [],
      };
    } catch (error) {
      console.error('Error updating Google Meet:', error);
      throw new Error('Failed to update Google Meet meeting');
    }
  }

  async deleteMeeting(eventId: string): Promise<void> {
    try {
      await this.calendar.events.delete({
        calendarId: 'primary',
        eventId,
        sendUpdates: 'all',
      });
    } catch (error) {
      console.error('Error deleting Google Meet:', error);
      throw new Error('Failed to delete Google Meet meeting');
    }
  }
}