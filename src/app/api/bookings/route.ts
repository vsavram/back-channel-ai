import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { mentorId, scheduledAt, duration, notes } = await request.json();

    const booking = await prisma.booking.create({
      data: {
        menteeId: session.user.id,
        mentorId,
        scheduledAt: new Date(scheduledAt),
        duration,
        notes,
        status: "PENDING",
      },
      include: {
        mentor: {
          include: {
            profile: true,
            mentorProfile: true,
          },
        },
        mentee: {
          include: {
            profile: true,
          },
        },
      },
    });

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Booking error:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    
    let whereClause: any = {
      OR: [
        { menteeId: session.user.id },
        { mentorId: session.user.id },
      ],
    };

    if (status) {
      whereClause.status = status;
    }

    const bookings = await prisma.booking.findMany({
      where: whereClause,
      include: {
        mentor: {
          include: {
            profile: true,
            mentorProfile: true,
          },
        },
        mentee: {
          include: {
            profile: true,
          },
        },
        payment: true,
        review: true,
      },
      orderBy: {
        scheduledAt: "desc",
      },
    });

    return NextResponse.json(bookings);
  } catch (error) {
    console.error("Fetch bookings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}