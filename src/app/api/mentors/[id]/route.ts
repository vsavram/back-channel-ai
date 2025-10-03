// src/app/api/mentors/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const mentor = await prisma.user.findUnique({
      where: { 
        id: params.id,
        role: 'MENTOR'
      },
      include: {
        profile: true,
        mentorProfile: {
          include: {
            specialties: true
          }
        }
      }
    });

    if (!mentor || !mentor.mentorProfile) {
      return NextResponse.json({ error: "Mentor not found" }, { status: 404 });
    }

    // Calculate rating and total sessions from completed bookings
    const completedBookings = await prisma.booking.count({
      where: {
        mentorId: params.id,
        status: 'COMPLETED'
      }
    });

    // For rating, you'd typically get this from reviews
    // For now, we'll calculate a basic rating based on completion rate
    const totalBookings = await prisma.booking.count({
      where: {
        mentorId: params.id,
        status: {
          in: ['COMPLETED', 'ACCEPTED', 'REJECTED', 'CANCELLED']
        }
      }
    });

    const completionRate = totalBookings > 0 ? completedBookings / totalBookings : 0;
    const estimatedRating = 3.5 + (completionRate * 1.5); // Scale to 3.5-5.0 range

    // Don't include sensitive information like email in public profile
    const publicProfile = {
      id: mentor.id,
      profile: mentor.profile,
      mentorProfile: mentor.mentorProfile,
      specialties: mentor.mentorProfile.specialties,
      rating: Math.round(estimatedRating * 10) / 10,
      totalSessions: completedBookings
    };

    return NextResponse.json(publicProfile);
  } catch (error) {
    console.error("Fetch mentor profile error:", error);
    return NextResponse.json(
      { error: "Failed to fetch mentor profile" },
      { status: 500 }
    );
  }
}