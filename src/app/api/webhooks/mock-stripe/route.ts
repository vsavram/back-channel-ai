import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendBookingConfirmation } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    if (body.type === "checkout.session.completed") {
      const session = body.data.object;
      const { bookingId } = session.metadata;

      // Create payment record
      await prisma.payment.create({
        data: {
          bookingId,
          userId: "placeholder", // Will be updated with actual mentee ID
          amount: Number(session.amount_total) / 100,
          stripePaymentId: session.payment_intent,
          stripePaymentIntent: session.payment_intent,
          status: "succeeded",
        },
      });

      // Update booking status
      const booking = await prisma.booking.update({
        where: { id: bookingId },
        data: { 
          status: "ACCEPTED",
          meetingLink: `${process.env.NEXT_PUBLIC_URL}/meetings/${bookingId}`,
        },
        include: {
          mentor: {
            include: {
              profile: true,
            },
          },
          mentee: {
            include: {
              profile: true,
            },
          },
        },
      });

      // Update payment with correct user ID
      await prisma.payment.update({
        where: { bookingId },
        data: { userId: booking.menteeId },
      });

      // Send confirmation emails
      await Promise.all([
        sendBookingConfirmation({
          to: booking.mentor.email,
          mentorName: `${booking.mentor.profile!.firstName} ${booking.mentor.profile!.lastName}`,
          menteeName: `${booking.mentee.profile!.firstName} ${booking.mentee.profile!.lastName}`,
          scheduledAt: booking.scheduledAt,
          duration: booking.duration,
          meetingLink: booking.meetingLink!,
        }),
        sendBookingConfirmation({
          to: booking.mentee.email,
          mentorName: `${booking.mentor.profile!.firstName} ${booking.mentor.profile!.lastName}`,
          menteeName: `${booking.mentee.profile!.firstName} ${booking.mentee.profile!.lastName}`,
          scheduledAt: booking.scheduledAt,
          duration: booking.duration,
          meetingLink: booking.meetingLink!,
        }),
      ]);

      console.log("✅ Mock payment processed successfully for booking:", bookingId);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Mock webhook error:", error);
    return NextResponse.json(
      { error: "Failed to process mock payment" },
      { status: 500 }
    );
  }
}