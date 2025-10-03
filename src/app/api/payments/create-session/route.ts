import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { stripe } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { bookingId } = await request.json();

    // Check for mock payments first
    if (process.env.MOCK_PAYMENTS === "true") {
      return NextResponse.json({ 
        sessionUrl: `/mock-payment/${bookingId}?amount=100&mentor=Test Mentor` 
      });
    }

    // Get booking details for real payment processing
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        mentor: {
          include: {
            profile: true,
            mentorProfile: true,
          },
        },
      },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Booking not found" },
        { status: 404 }
      );
    }

    // Calculate amount (mentor rate * duration in hours)
    const amount = Number(booking.mentor.mentorProfile!.hourlyRate) * 
                  (booking.duration / 60);
    const platformFee = amount * 0.1; // 10% platform fee
    const mentorAmount = amount - platformFee;

    // Create Stripe checkout session
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${booking.duration}-minute mentorship session`,
              description: `With ${booking.mentor.profile!.firstName} ${booking.mentor.profile!.lastName}`,
            },
            unit_amount: Math.round(amount * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.NEXT_PUBLIC_URL}/bookings/${bookingId}/success`,
      cancel_url: `${process.env.NEXT_PUBLIC_URL}/bookings/${bookingId}/cancel`,
      metadata: {
        bookingId,
        mentorId: booking.mentorId,
        menteeId: booking.menteeId,
        platformFee: platformFee.toString(),
        mentorAmount: mentorAmount.toString(),
      },
    });

    return NextResponse.json({ sessionUrl: checkoutSession.url });
  } catch (error) {
    console.error("Create payment session error:", error);
    return NextResponse.json(
      { error: "Failed to create payment session" },
      { status: 500 }
    );
  }
}