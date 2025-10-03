// src/app/api/settings/notifications/route.ts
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
    let notificationSettings = await prisma.notificationSettings.findUnique({
      where: { userId: session.user.id },
    });

    // Create default settings if none exist
    if (!notificationSettings) {
      notificationSettings = await prisma.notificationSettings.create({
        data: {
          userId: session.user.id,
          emailNotifications: true,
          pushNotifications: true,
          smsNotifications: false,
          bookingReminders: true,
          sessionReminders: true,
          messageNotifications: true,
          paymentNotifications: true,
          platformUpdates: true,
          securityAlerts: true,
          marketingEmails: false,
        },
      });
    }

    return NextResponse.json(notificationSettings);
  } catch (error) {
    console.error("Fetch notification settings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch notification settings" },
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
    
    const notificationSettings = await prisma.notificationSettings.upsert({
      where: { userId: session.user.id },
      update: data,
      create: {
        userId: session.user.id,
        ...data,
      },
    });

    return NextResponse.json(notificationSettings);
  } catch (error) {
    console.error("Update notification settings error:", error);
    return NextResponse.json(
      { error: "Failed to update notification settings" },
      { status: 500 }
    );
  }
}