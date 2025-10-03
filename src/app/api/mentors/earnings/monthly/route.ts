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
    // Get payments from the last 12 months
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const payments = await prisma.payment.findMany({
      where: {
        booking: {
          mentorId: session.user.id,
          status: 'COMPLETED',
          scheduledAt: {
            gte: twelveMonthsAgo
          }
        }
      },
      include: {
        booking: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    // Group by month
    const monthlyData = payments.reduce((acc, payment) => {
      const month = payment.booking.scheduledAt.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long' 
      });
      
      if (!acc[month]) {
        acc[month] = {
          month,
          earnings: 0,
          sessions: 0
        };
      }
      
      acc[month].earnings += Number(payment.amount) * 0.9; // Mentor gets 90%
      acc[month].sessions += 1;
      
      return acc;
    }, {} as Record<string, { month: string; earnings: number; sessions: number }>);

    // Convert to array and round earnings
    const result = Object.values(monthlyData).map(data => ({
      ...data,
      earnings: Math.round(data.earnings)
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("Fetch monthly earnings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch monthly earnings" },
      { status: 500 }
    );
  }
}