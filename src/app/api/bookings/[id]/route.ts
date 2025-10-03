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
    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        mentor: {
          include: {
            profile: {
              include: {
                socialLinks: true
              }
            },
            mentorProfile: {
              include: {
                specialties: true
              }
            }
          }
        },
        mentee: {
          include: {
            profile: {
              include: {
                socialLinks: true
              }
            }
          }
        },
        payment: true
      }
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Check if user has permission to view this booking
    const isMentor = session.user.role === "MENTOR";
    const hasPermission = (
      (isMentor && booking.mentorId === session.user.id) ||
      (!isMentor && booking.menteeId === session.user.id)
    );

    if (!hasPermission) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Fetch booking details error:", error);
    return NextResponse.json(
      { error: "Failed to fetch booking details" },
      { status: 500 }
    );
  }
}