// src/app/api/data-export/route.ts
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
    // Gather all user data
    const userData = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        profile: {
          include: {
            experiences: true,
            interests: true,
            education: true,
            socialLinks: true,
          },
        },
        mentorProfile: {
          include: {
            specialties: true,
            availabilities: true,
          },
        },
        menteeBookings: {
          include: {
            mentor: {
              include: {
                profile: true,
                mentorProfile: true,
              },
            },
            payment: true,
            review: true,
          },
        },
        mentorBookings: {
          include: {
            mentee: {
              include: {
                profile: true,
              },
            },
            payment: true,
            review: true,
          },
        },
        sentMessages: true,
        receivedMessages: true,
        reviews: true,
        privacySettings: true,
        notificationSettings: true,
      },
    });

    if (!userData) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Remove sensitive data
    const sanitizedData = {
      ...userData,
      password: undefined, // Remove password hash
      email: userData.email, // Keep email for data export
    };

    // Create JSON blob
    const jsonData = JSON.stringify(sanitizedData, null, 2);
    const blob = new Blob([jsonData], { type: "application/json" });

    // Return as downloadable file
    return new NextResponse(blob, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="my-data-${session.user.id}.json"`,
      },
    });
  } catch (error) {
    console.error("Data export error:", error);
    return NextResponse.json(
      { error: "Failed to export data" },
      { status: 500 }
    );
  }
}