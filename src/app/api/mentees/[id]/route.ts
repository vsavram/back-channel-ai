import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const menteeId = params.id;

    // Find the mentee
    const mentee = await prisma.user.findUnique({
      where: { 
        id: menteeId,
        role: 'MENTEE'
      },
      include: {
        profile: {
          include: {
            socialLinks: true,
            interests: true
          }
        }
      }
    });

    if (!mentee) {
      return NextResponse.json({ error: "Mentee not found" }, { status: 404 });
    }

    // Check permissions - only mentors who have sessions can view
    if (session.user.role !== 'MENTOR') {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // Check if mentor has had any sessions with this mentee
    const sharedBooking = await prisma.booking.findFirst({
      where: {
        mentorId: session.user.id,
        menteeId: menteeId
      }
    });

    if (!sharedBooking) {
      return NextResponse.json({ 
        error: "You can only view profiles of mentees you have sessions with" 
      }, { status: 403 });
    }

    // Get session count
    const totalSessions = await prisma.booking.count({
      where: {
        menteeId: menteeId,
        status: 'COMPLETED'
      }
    });

    // Return formatted profile data
    const menteeProfile = {
      id: mentee.id,
      email: mentee.email,
      profile: mentee.profile,
      totalSessions,
      joinedAt: mentee.createdAt,
      rating: null // You can add rating calculation later if needed
    };

    return NextResponse.json(menteeProfile);
  } catch (error) {
    console.error("Fetch mentee profile error:", error);
    return NextResponse.json(
      { error: "Failed to fetch mentee profile" },
      { status: 500 }
    );
  }
}