// src/app/api/privacy-settings/route.ts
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
    let privacySettings = await prisma.privacySettings.findUnique({
      where: { userId: session.user.id },
    });

    // Create default settings if they don't exist
    if (!privacySettings) {
      privacySettings = await prisma.privacySettings.create({
        data: {
          userId: session.user.id,
          profileVisibility: "PUBLIC", // Use your enum value
          showEmail: false,
          showPhone: false,
          allowDirectMessages: true,
          allowBookingNotifications: true,
          allowMarketingEmails: false,
          allowDataAnalytics: true,
          twoFactorEnabled: false,
        },
      });
    }

    // Transform enum to lowercase for frontend compatibility
    const settings = {
      ...privacySettings,
      profileVisibility: privacySettings.profileVisibility.toLowerCase(),
    };

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Privacy settings fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch privacy settings" },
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

    const {
      profileVisibility,
      showEmail,
      showPhone,
      allowDirectMessages,
      allowBookingNotifications,
      allowMarketingEmails,
      allowDataAnalytics,
      twoFactorEnabled,
    } = data;

    const updateData: any = {};
    
    // Transform profileVisibility to uppercase for enum
    if (profileVisibility !== undefined) {
      updateData.profileVisibility = profileVisibility.toUpperCase();
    }
    if (showEmail !== undefined) updateData.showEmail = showEmail;
    if (showPhone !== undefined) updateData.showPhone = showPhone;
    if (allowDirectMessages !== undefined) updateData.allowDirectMessages = allowDirectMessages;
    if (allowBookingNotifications !== undefined) updateData.allowBookingNotifications = allowBookingNotifications;
    if (allowMarketingEmails !== undefined) updateData.allowMarketingEmails = allowMarketingEmails;
    if (allowDataAnalytics !== undefined) updateData.allowDataAnalytics = allowDataAnalytics;
    if (twoFactorEnabled !== undefined) updateData.twoFactorEnabled = twoFactorEnabled;

    const updatedSettings = await prisma.privacySettings.upsert({
      where: { userId: session.user.id },
      update: updateData,
      create: {
        userId: session.user.id,
        profileVisibility: "PUBLIC",
        ...updateData,
      },
    });

    console.log(`✅ Privacy settings updated for user ${session.user.id}`);

    // Transform back for response
    const settings = {
      ...updatedSettings,
      profileVisibility: updatedSettings.profileVisibility.toLowerCase(),
    };

    return NextResponse.json({
      message: "Privacy settings updated successfully",
      settings,
    });
  } catch (error) {
    console.error("Privacy settings update error:", error);
    return NextResponse.json(
      { error: "Failed to update privacy settings" },
      { status: 500 }
    );
  }
}