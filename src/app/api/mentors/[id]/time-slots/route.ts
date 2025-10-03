import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const url = new URL(request.url);
    const startDate = url.searchParams.get("startDate");
    const endDate = url.searchParams.get("endDate");

    let whereClause: any = {
      mentorId: params.id,
      isAvailable: true,
      startTime: {
        gte: startDate ? new Date(startDate) : new Date(),
      },
    };

    if (endDate) {
      whereClause.startTime.lte = new Date(endDate);
    }

    const timeSlots = await prisma.mentorTimeSlot.findMany({
      where: whereClause,
      orderBy: { startTime: "asc" },
      take: 50, // Limit to 50 slots to prevent performance issues
    });

    return NextResponse.json(timeSlots);
  } catch (error) {
    console.error("Fetch mentor time slots error:", error);
    return NextResponse.json(
      { error: "Failed to fetch time slots" },
      { status: 500 }
    );
  }
}