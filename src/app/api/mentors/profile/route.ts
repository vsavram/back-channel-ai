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
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        profile: true,
        mentorProfile: {
          include: {
            specialties: true
          }
        }
      }
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("Fetch mentor profile error:", error);
    return NextResponse.json(
      { error: "Failed to fetch mentor profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MENTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { hourlyRate } = await request.json();

    if (!hourlyRate || hourlyRate < 10 || hourlyRate > 500) {
      return NextResponse.json({ error: "Invalid hourly rate" }, { status: 400 });
    }

    await prisma.mentorProfile.update({
      where: { userId: session.user.id },
      data: { hourlyRate: hourlyRate }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update mentor profile error:", error);
    return NextResponse.json(
      { error: "Failed to update mentor profile" },
      { status: 500 }
    );
  }
}