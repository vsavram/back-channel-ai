// src/app/api/settings/mentorship/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get user data from existing profile API structure
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        mentorProfile: {
          include: {
            specialties: true,
          },
        },
        profile: {
          include: {
            interests: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    let mentorshipPreferences = await prisma.mentorshipPreferences.findUnique({
      where: { userId: session.user.id },
    });

    // Create default preferences if none exist
    if (!mentorshipPreferences) {
      mentorshipPreferences = await prisma.mentorshipPreferences.create({
        data: {
          userId: session.user.id,
          autoAcceptBookings: false,
          requireAdvanceNotice: 24,
          maxSessionsPerDay: 5,
          maxSessionsPerWeek: 25,
          sessionBufferMinutes: 15,
          allowWeekendBookings: true,
          allowEveningBookings: true,
          defaultSessionDuration: 30,
          googleCalendarIntegrated: false,
          outlookCalendarIntegrated: false,
        },
      });
    }

    return NextResponse.json({
      user,
      mentorshipPreferences,
    });
  } catch (error) {
    console.error("Fetch mentorship preferences error:", error);
    return NextResponse.json(
      { error: "Failed to fetch mentorship preferences" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await request.json();
    
    // Update mentorship preferences (user settings, not booking logic)
    if (data.mentorshipPreferences) {
      await prisma.mentorshipPreferences.upsert({
        where: { userId: session.user.id },
        update: data.mentorshipPreferences,
        create: {
          userId: session.user.id,
          ...data.mentorshipPreferences,
        },
      });
    }

    // Only update basic mentor profile flags (not core profile data)
    if (session.user.role === "MENTOR" && data.mentorProfile) {
      await prisma.mentorProfile.update({
        where: { userId: session.user.id },
        data: {
          acceptingBookings: data.mentorProfile.acceptingBookings,
        },
      });
    }

    return NextResponse.json({ message: "Mentorship preferences updated successfully" });
  } catch (error) {
    console.error("Update mentorship preferences error:", error);
    return NextResponse.json(
      { error: "Failed to update mentorship preferences" },
      { status: 500 }
    );
  }
}