import { prisma } from './db';
import { GoogleMeetService, MeetingDetails } from './googleMeetService';
import { sendMeetingConfirmation, sendMeetingReminder } from './emailService';

export class MeetingAutomationService {
  private googleMeetService: GoogleMeetService;

  constructor() {
    this.googleMeetService = new GoogleMeetService();
  }

  async processBookingPayment(bookingId: string): Promise<void> {
    try {
      // Get booking details
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          mentor: {
            include: {
              profile: true,
              mentorProfile: true,
            },
          },
          mentee: {
            include: {
              profile: true,
            },
          },
        },
      });

      if (!booking) {
        throw new Error('Booking not found');
      }

      // Create Google Meet
      const meetingTitle = `Mentorship Session: ${booking.mentor.profile!.firstName} & ${booking.mentee.profile!.firstName}`;
      const meetingDescription = `Mentorship session between ${booking.mentor.profile!.firstName} ${booking.mentor.profile!.lastName} (${booking.mentor.mentorProfile!.jobTitle} at ${booking.mentor.mentorProfile!.company}) and ${booking.mentee.profile!.firstName} ${booking.mentee.profile!.lastName}.`;

      const meetingDetails = await this.googleMeetService.createMeeting({
        title: meetingTitle,
        startTime: booking.scheduledAt,
        duration: booking.duration,
        attendeeEmails: [booking.mentor.email, booking.mentee.email],
        description: meetingDescription,
      });

      // Update booking with meeting details
      await prisma.booking.update({
        where: { id: bookingId },
        data: {
          status: 'ACCEPTED',
          meetingLink: meetingDetails.meetingUrl,
          meetingId: meetingDetails.meetingId
        },
      });

      // Prepare email data
      const emailData = {
        mentorName: `${booking.mentor.profile!.firstName} ${booking.mentor.profile!.lastName}`,
        menteeName: `${booking.mentee.profile!.firstName} ${booking.mentee.profile!.lastName}`,
        scheduledAt: booking.scheduledAt,
        duration: booking.duration,
        meetingUrl: meetingDetails.meetingUrl,
        meetingId: meetingDetails.meetingId,
        eventId: meetingDetails.eventId,
      };

      // Send confirmation emails to both parties
      await Promise.all([
        sendMeetingConfirmation({
          ...emailData,
          to: booking.mentor.email,
        }),
        sendMeetingConfirmation({
          ...emailData,
          to: booking.mentee.email,
        }),
      ]);

      // Note: Reminders will be handled by the cron job system
      console.log(`✅ Google Meet created and emails sent for booking ${bookingId}`);
    } catch (error) {
      console.error('Error processing booking payment:', error);
      throw error;
    }
  }

  // 🔧 FIXED: Use the simple Booking model approach instead of EmailReminder table
  async sendScheduledReminders(): Promise<void> {
    try {
      // Find bookings scheduled for tomorrow that haven't had reminders sent
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);

      const dayAfterTomorrow = new Date(tomorrow);
      dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

      const bookingsToRemind = await prisma.booking.findMany({
        where: {
          scheduledAt: {
            gte: tomorrow,
            lt: dayAfterTomorrow,
          },
          status: 'ACCEPTED',
          reminderSent: false, // Use the Booking model flag
          meetingLink: { not: null },
        },
        include: {
          mentor: { include: { profile: true } },
          mentee: { include: { profile: true } },
        },
      });

      console.log(`📅 Found ${bookingsToRemind.length} bookings to send reminders for`);

      for (const booking of bookingsToRemind) {
        try {
          const emailData = {
            mentorName: `${booking.mentor.profile!.firstName} ${booking.mentor.profile!.lastName}`,
            menteeName: `${booking.mentee.profile!.firstName} ${booking.mentee.profile!.lastName}`,
            scheduledAt: booking.scheduledAt,
            duration: booking.duration,
            meetingUrl: booking.meetingLink!,
            meetingId: booking.meetingId || '',
            eventId: '',
          };
          
          await Promise.all([
            sendMeetingReminder({
              ...emailData,
              to: booking.mentor.email,
            }),
            sendMeetingReminder({
              ...emailData,
              to: booking.mentee.email,
            }),
          ]);

          // Mark reminder as sent in the Booking model
          await prisma.booking.update({
            where: { id: booking.id },
            data: {
              reminderSent: true,
              reminderSentAt: new Date(),
            },
          });

          console.log(`✅ Reminder sent for booking ${booking.id}`);
        } catch (error) {
          console.error(`❌ Failed to send reminder for booking ${booking.id}:`, error);
        }
      }

      console.log(`📧 Reminder process completed. Sent ${bookingsToRemind.length} reminders.`);
    } catch (error) {
      console.error('Error in reminder service:', error);
      throw error;
    }
  }

  // ✅ KEEPING: Your reschedule functionality (unchanged)
  async rescheduleBooking(bookingId: string, newStartTime: Date): Promise<void> {
    try {
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          mentor: { include: { profile: true } },
          mentee: { include: { profile: true } },
        },
      });

      if (!booking || !booking.meetingId) {
        throw new Error('Booking or meeting not found');
      }

      // Update Google Meet event
      await this.googleMeetService.updateMeeting(booking.meetingId, {
        startTime: newStartTime,
        duration: booking.duration,
      });

      // Update booking in database
      await prisma.booking.update({
        where: { id: bookingId },
        data: { 
          scheduledAt: newStartTime,
          // Reset reminder flags since it's a new time
          reminderSent: false,
          reminderSentAt: null,
        },
      });

      console.log(`✅ Meeting rescheduled for booking ${bookingId}`);
    } catch (error) {
      console.error('Error rescheduling meeting:', error);
      throw error;
    }
  }

  // ✅ KEEPING: Your cancel functionality (mostly unchanged)
  async cancelBooking(bookingId: string): Promise<void> {
    try {
      const booking = await prisma.booking.findUnique({
        where: { id: bookingId },
      });

      if (!booking || !booking.meetingId) {
        throw new Error('Booking or meeting not found');
      }

      // Delete Google Meet event
      await this.googleMeetService.deleteMeeting(booking.meetingId);

      // Update booking status
      await prisma.booking.update({
        where: { id: bookingId },
        data: { 
          status: 'CANCELLED',
          meetingLink: null,
          meetingId: null
        },
      });

      console.log(`✅ Meeting cancelled for booking ${bookingId}`);
    } catch (error) {
      console.error('Error cancelling meeting:', error);
      throw error;
    }
  }
}