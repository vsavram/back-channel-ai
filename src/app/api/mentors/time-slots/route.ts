import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MENTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { timeSlots } = await request.json();

    // Validate time slots
    const validSlots = timeSlots.filter((slot: any) => {
      const startTime = new Date(slot.startTime);
      const endTime = new Date(slot.endTime);
      return startTime > new Date() && endTime > startTime;
    });

    if (validSlots.length === 0) {
      return NextResponse.json({ error: "No valid time slots provided" }, { status: 400 });
    }

    const createdSlots = await Promise.all(
      validSlots.map((slot: any) =>
        prisma.mentorTimeSlot.create({
          data: {
            mentorId: session.user.id,
            startTime: new Date(slot.startTime),
            endTime: new Date(slot.endTime),
            timezone: slot.timezone || 'America/New_York',
          },
        })
      )
    );

    return NextResponse.json(createdSlots);
  } catch (error) {
    console.error("Create time slots error:", error);
    return NextResponse.json(
      { error: "Failed to create time slots" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MENTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const url = new URL(request.url);
    const includeBooked = url.searchParams.get("includeBooked") === "true";

    const whereClause: any = {
      mentorId: session.user.id,
      startTime: { gte: new Date() },
    };

    if (!includeBooked) {
      whereClause.isAvailable = true;
    }

    const timeSlots = await prisma.mentorTimeSlot.findMany({
      where: whereClause,
      orderBy: { startTime: "asc" },
    });

    return NextResponse.json(timeSlots);
  } catch (error) {
    console.error("Fetch time slots error:", error);
    return NextResponse.json(
      { error: "Failed to fetch time slots" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "MENTOR") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { timeSlotId } = await request.json();

    // Check if the time slot belongs to the mentor and isn't booked
    const timeSlot = await prisma.mentorTimeSlot.findFirst({
      where: {
        id: timeSlotId,
        mentorId: session.user.id,
        isAvailable: true,
      },
    });

    if (!timeSlot) {
      return NextResponse.json(
        { error: "Time slot not found or already booked" },
        { status: 404 }
      );
    }

    await prisma.mentorTimeSlot.delete({
      where: { id: timeSlotId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete time slot error:", error);
    return NextResponse.json(
      { error: "Failed to delete time slot" },
      { status: 500 }
    );
  }
}