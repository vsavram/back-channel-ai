import Stripe from "stripe";

const isMockMode = process.env.MOCK_PAYMENTS === "true";

// Create stripe instance based on mode
export const stripe = isMockMode ? 
  // Mock stripe object for development
  {
    checkout: {
      sessions: {
        create: async (params: any) => ({
          id: `cs_mock_${Date.now()}`,
          url: `/mock-payment/${params.metadata.bookingId}`,
          payment_intent: `pi_mock_${Date.now()}`,
          metadata: params.metadata,
          amount_total: params.line_items[0].price_data.unit_amount,
        }),
      },
    },
    webhooks: {
      constructEvent: (body: string, signature: string, secret: string) => ({
        type: "checkout.session.completed",
        data: { object: JSON.parse(body) },
      }),
    },
  } : 
  // Real Stripe instance for production
  new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2023-10-16",
    typescript: true,
  });

export const getStripeSession = async ({
  bookingId,
  mentorId,
  menteeId,
  amount,
  duration,
  mentorName,
}: {
  bookingId: string;
  mentorId: string;
  menteeId: string;
  amount: number;
  duration: number;
  mentorName: string;
}) => {
  if (isMockMode) {
    // Return mock session for development
    return {
      id: `cs_mock_${Date.now()}`,
      url: `/mock-payment/${bookingId}?amount=${amount}&mentor=${encodeURIComponent(mentorName)}`,
      payment_intent: `pi_mock_${Date.now()}`,
      metadata: {
        bookingId,
        mentorId,
        menteeId,
      },
    };
  }

  // Real Stripe session creation
  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: `${duration}-minute mentorship session`,
            description: `With ${mentorName}`,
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
      mentorId,
      menteeId,
    },
  });

  return session;
};