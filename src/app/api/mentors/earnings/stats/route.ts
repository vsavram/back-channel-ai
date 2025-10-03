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
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    // Get all completed payments for this mentor
    const allPayments = await prisma.payment.findMany({
      where: {
        booking: {
          mentorId: session.user.id,
          status: 'COMPLETED'
        }
      },
      include: {
        booking: true
      }
    });

    // Calculate total earnings (platform keeps 10%)
    const totalEarnings = allPayments.reduce((sum, payment) => {
      return sum + Number(payment.amount) * 0.9; // Mentor gets 90%
    }, 0);

    // This month's earnings
    const thisMonthPayments = allPayments.filter(payment => 
      payment.booking.scheduledAt >= startOfMonth
    );
    const thisMonth = thisMonthPayments.reduce((sum, payment) => {
      return sum + Number(payment.amount) * 0.9;
    }, 0);

    // Last month's earnings
    const lastMonthPayments = allPayments.filter(payment => 
      payment.booking.scheduledAt >= startOfLastMonth && 
      payment.booking.scheduledAt <= endOfLastMonth
    );
    const lastMonth = lastMonthPayments.reduce((sum, payment) => {
      return sum + Number(payment.amount) * 0.9;
    }, 0);

    // This year's earnings
    const thisYearPayments = allPayments.filter(payment => 
      payment.booking.scheduledAt >= startOfYear
    );
    const thisYear = thisYearPayments.reduce((sum, payment) => {
      return sum + Number(payment.amount) * 0.9;
    }, 0);

    // Session counts
    const sessionsThisMonth = thisMonthPayments.length;
    const sessionsLastMonth = lastMonthPayments.length;

    // Calculate average session length
    const avgSessionLength = allPayments.length > 0 
      ? allPayments.reduce((sum, payment) => sum + payment.booking.duration, 0) / allPayments.length 
      : 0;

    // Calculate monthly growth
    const monthlyGrowth = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : 0;

    const stats = {
      totalEarnings: Math.round(totalEarnings),
      thisMonth: Math.round(thisMonth),
      lastMonth: Math.round(lastMonth),
      thisYear: Math.round(thisYear),
      sessionsThisMonth,
      sessionsLastMonth,
      avgSessionLength: Math.round(avgSessionLength),
      monthlyGrowth: Math.round(monthlyGrowth * 10) / 10
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error("Fetch earnings stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch earnings stats" },
      { status: 500 }
    );
  }
}