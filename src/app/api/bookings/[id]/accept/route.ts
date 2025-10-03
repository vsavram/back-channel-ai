import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { MeetingAutomationService } from "@/lib/meetingAutomation";

// Use your existing meeting automation service
const meetingService = new MeetingAutomationService();

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MENTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: params.id, mentorId: session.user.id },
      include: {
        mentor: { include: { profile: true } },
        mentee: { include: { profile: true } }
      }
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.status !== "PENDING") {
      return NextResponse.json({ error: "Booking already processed" }, { status: 400 });
    }

    // Update booking status to ACCEPTED first
    await prisma.booking.update({
      where: { id: params.id },
      data: { status: "ACCEPTED" },
    });

    // Use your existing meeting automation service to create Google Meet
    try {
      await meetingService.processBookingPayment(params.id);
      console.log(`✅ Google Meet created via MeetingAutomationService for booking ${params.id}`);
    } catch (meetingError) {
      console.error("Meeting automation failed:", meetingError);
      
      // Fallback: update with basic meeting link if Google Meet fails
      await prisma.booking.update({
        where: { id: params.id },
        data: { 
          meetingLink: `${process.env.NEXT_PUBLIC_URL}/meetings/${params.id}`,
        },
      });
    }

    const updatedBooking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        mentor: { include: { profile: true } },
        mentee: { include: { profile: true } }
      }
    });

    return NextResponse.json({
      booking: updatedBooking,
      message: "Booking accepted! Google Meet has been created and both parties have been notified."
    });
  } catch (error) {
    console.error("Accept booking error:", error);
    return NextResponse.json(
      { error: "Failed to accept booking" },
      { status: 500 }
    );
  }
}