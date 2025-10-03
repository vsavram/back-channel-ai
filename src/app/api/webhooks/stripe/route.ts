// src/app/api/webhooks/stripe/route.ts
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/db";
import { sendBookingConfirmation } from "@/lib/email";
import { MeetingAutomationService } from "@/lib/meetingAutomation";

// Initialize the meeting automation service
const meetingService = new MeetingAutomationService();

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = headers().get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "No signature" },
      { status: 400 }
    );
  }

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Invalid signature" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const { bookingId, mentorId, menteeId, platformFee, mentorAmount } = 
      session.metadata as any;

    try {
      // Create payment record (existing logic)
      await prisma.payment.create({
        data: {
          bookingId,
          userId: menteeId,
          amount: Number(session.amount_total) / 100, // Convert from cents
          stripePaymentId: session.payment_intent as string,
          stripePaymentIntent: session.payment_intent as string,
          status: "succeeded",
        },
      });

      // 🆕 NEW: Use the meeting automation service instead of manual meeting link
      // This will create Google Meet, update booking, and send enhanced emails
      try {
        await meetingService.processBookingPayment(bookingId);
        console.log(`✅ Google Meet created and emails sent for booking ${bookingId}`);
      } catch (meetingError) {
        console.error("Meeting automation failed, falling back to basic flow:", meetingError);
        
        // Fallback to your existing logic if Google Meet fails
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

        // Send your existing confirmation emails as fallback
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
      }

    } catch (error) {
      console.error("Error processing payment:", error);
      return NextResponse.json(
        { error: "Failed to process payment" },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ received: true });
}