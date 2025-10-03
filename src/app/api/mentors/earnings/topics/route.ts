import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MENTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get mentor's specialties
    const mentorProfile = await prisma.mentorProfile.findUnique({
      where: { userId: session.user.id },
      include: { specialties: true }
    });

    if (!mentorProfile) {
      return NextResponse.json([]);
    }

    // Get completed bookings with payments
    const completedBookings = await prisma.booking.findMany({
      where: {
        mentorId: session.user.id,
        status: 'COMPLETED'
      },
      include: {
        payment: true
      }
    });

    // Since we don't have topic tracking in bookings, we'll distribute earnings
    // across specialties proportionally. In a real app, you'd track topics per booking.
    const totalSessions = completedBookings.length;
    const totalEarnings = completedBookings.reduce((sum, booking) => {
      return sum + (booking.payment ? Number(booking.payment.amount) * 0.9 : 0);
    }, 0);

    const topicBreakdown = mentorProfile.specialties.map((specialty, index) => {
      // Distribute sessions and earnings roughly evenly across specialties
      // In practice, you'd track which specialty each booking was for
      const sessionsForTopic = Math.floor(totalSessions / mentorProfile.specialties.length) + 
        (index < totalSessions % mentorProfile.specialties.length ? 1 : 0);
      
      const earningsForTopic = Math.round((totalEarnings / mentorProfile.specialties.length));

      return {
        topic: specialty.name,
        sessions: sessionsForTopic,
        earnings: earningsForTopic
      };
    }).filter(topic => topic.sessions > 0);

    return NextResponse.json(topicBreakdown);
  } catch (error) {
    console.error("Fetch topic breakdown error:", error);
    return NextResponse.json(
      { error: "Failed to fetch topic breakdown" },
      { status: 500 }
    );
  }
}