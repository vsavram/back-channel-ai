// src/app/api/settings/communication/route.ts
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
    let communicationSettings = await prisma.communicationSettings.findUnique({
      where: { userId: session.user.id },
    });

    // Create default settings if none exist
    if (!communicationSettings) {
      communicationSettings = await prisma.communicationSettings.create({
        data: {
          userId: session.user.id,
          language: "en",
          timezone: "America/New_York",
          dateFormat: "MM/DD/YYYY",
          timeFormat: "12h",
          videoQuality: "auto",
          audioEnabled: true,
          videoEnabled: true,
          screenShareEnabled: true,
          autoJoinMeetings: false,
        },
      });
    }

    return NextResponse.json(communicationSettings);
  } catch (error) {
    console.error("Fetch communication settings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch communication settings" },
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
    
    const communicationSettings = await prisma.communicationSettings.upsert({
      where: { userId: session.user.id },
      update: data,
      create: {
        userId: session.user.id,
        ...data,
      },
    });

    return NextResponse.json(communicationSettings);
  } catch (error) {
    console.error("Update communication settings error:", error);
    return NextResponse.json(
      { error: "Failed to update communication settings" },
      { status: 500 }
    );
  }
}