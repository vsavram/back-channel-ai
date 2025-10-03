// src/app/api/bookings/request/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MENTEE") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { mentorId, timeSlotId, scheduledAt, duration, notes } = body;

    // Validate input - support both legacy (timeSlotId) and enhanced (scheduledAt) booking
    if (!mentorId || (!timeSlotId && !scheduledAt)) {
      return NextResponse.json(
        { error: "Missing required fields: mentorId and either timeSlotId or scheduledAt" },
        { status: 400 }
      );
    }

    // Verify mentor exists and accepts bookings
    const mentor = await prisma.user.findUnique({
      where: { id: mentorId },
      include: {
        mentorProfile: true,
        profile: true,
      },
    });

    if (!mentor || !mentor.mentorProfile || !mentor.mentorProfile.acceptingBookings) {
      return NextResponse.json(
        { error: "Mentor not found or not accepting bookings" },
        { status: 404 }
      );
    }

    let bookingDateTime: Date;

    // Handle legacy booking (timeSlotId)
    if (timeSlotId) {
      const timeSlot = await prisma.mentorTimeSlot.findUnique({
        where: { id: timeSlotId },
      });

      if (!timeSlot || !timeSlot.isAvailable) {
        return NextResponse.json(
          { error: "Time slot not available" },
          { status: 400 }
        );
      }

      bookingDateTime = timeSlot.startTime;
    }
    // Handle enhanced booking (scheduledAt)
    else if (scheduledAt) {
      bookingDateTime = new Date(scheduledAt);

      // Validate the date is in the future
      if (bookingDateTime <= new Date()) {
        return NextResponse.json(
          { error: "Booking time must be in the future" },
          { status: 400 }
        );
      }

      // Check for existing bookings at the same time
      const bookingDuration = duration || 30;
      const endTime = new Date(bookingDateTime.getTime() + bookingDuration * 60000);

      const existingBooking = await prisma.booking.findFirst({
        where: {
          mentorId,
          scheduledAt: {
            gte: bookingDateTime,
            lt: endTime,
          },
          status: {
            in: ['PENDING', 'ACCEPTED'],
          },
        },
      });

      if (existingBooking) {
        return NextResponse.json(
          { error: "This time slot is already booked" },
          { status: 409 }
        );
      }

<<<<<<< HEAD
      // Enhanced calendar availability check
=======
      // Optional: Enhanced calendar availability check
>>>>>>> 7c8de8566dfd26dca7bca564540a62d0d55971f4
      try {
        // Import calendar service dynamically to avoid issues if not set up
        const { CalendarIntegrationService } = await import('@/lib/calendarIntegration');
        const calendarService = new CalendarIntegrationService();
        
        const conflicts = await calendarService.getUserAvailability(
          mentorId,
          bookingDateTime,
          endTime
        );

        const hasConflict = conflicts.some(event => 
          event.busy && (
            (bookingDateTime >= event.start && bookingDateTime < event.end) ||
            (endTime > event.start && endTime <= event.end) ||
            (bookingDateTime <= event.start && endTime >= event.end)
          )
        );

        if (hasConflict) {
          return NextResponse.json(
            { error: "This time slot is no longer available due to a calendar conflict" },
            { status: 409 }
          );
        }
      } catch (calendarError) {
        console.error('Calendar availability check failed:', calendarError);
        // Continue with booking even if calendar check fails
        // This ensures the system still works if calendar integration has issues
      }
    } else {
      return NextResponse.json(
        { error: "Either timeSlotId or scheduledAt is required" },
        { status: 400 }
      );
    }

    // Create the booking
    const booking = await prisma.booking.create({
      data: {
        menteeId: session.user.id,
        mentorId,
        scheduledAt: bookingDateTime,
        duration: duration || 30,
        notes: notes || "",
        status: "PENDING",
      },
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

    // Send notification email to mentor about the booking request (optional)
    try {
      console.log(`📧 Booking request created: ${booking.id} for ${bookingDateTime.toISOString()}`);
      // You can implement email notification here if desired
    } catch (emailError) {
      console.error('Failed to send notification email:', emailError);
      // Don't fail the booking if email fails
    }

    return NextResponse.json({
      success: true,
      booking: {
        id: booking.id,
        scheduledAt: booking.scheduledAt,
        duration: booking.duration,
        status: booking.status,
        mentor: {
          name: `${booking.mentor.profile!.firstName} ${booking.mentor.profile!.lastName}`,
          company: booking.mentor.mentorProfile!.company,
        },
      },
      message: "Booking request sent successfully",
    });

  } catch (error) {
    console.error("Booking request error:", error);
    return NextResponse.json(
      { error: "Failed to create booking request" },
      { status: 500 }
    );
  }
}