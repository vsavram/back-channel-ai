import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MENTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { reason } = await request.json();

    const booking = await prisma.booking.findUnique({
      where: { id: params.id, mentorId: session.user.id },
      include: {
        mentee: { include: { profile: true } }
      }
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.status !== "PENDING") {
      return NextResponse.json({ error: "Booking already processed" }, { status: 400 });
    }

    // Update booking to rejected
    await prisma.booking.update({
      where: { id: params.id },
      data: {
        status: "REJECTED",
        notes: reason ? `Rejected: ${reason}` : "Rejected by mentor",
      },
    });

    // Re-enable the time slot for other bookings
    const timeSlot = await prisma.mentorTimeSlot.findFirst({
      where: {
        mentorId: session.user.id,
        startTime: booking.scheduledAt,
        isAvailable: false,
      },
    });

    if (timeSlot) {
      await prisma.mentorTimeSlot.update({
        where: { id: timeSlot.id },
        data: { isAvailable: true },
      });
    }

    // Optional: Send rejection email to mentee
    // You can add this using your existing email service

    return NextResponse.json({
      message: "Booking rejected. The time slot is now available again."
    });
  } catch (error) {
    console.error("Reject booking error:", error);
    return NextResponse.json(
      { error: "Failed to reject booking" },
      { status: 500 }
    );
  }
}