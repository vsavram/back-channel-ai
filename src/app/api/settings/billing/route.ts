// src/app/api/settings/billing/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2023-10-16",
});

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get Stripe customer and payment methods
    let stripeData = null;
    if (user.stripeCustomerId) {
      try {
        const [customer, paymentMethods] = await Promise.all([
          stripe.customers.retrieve(user.stripeCustomerId),
          stripe.paymentMethods.list({
            customer: user.stripeCustomerId,
            type: 'card',
          }),
        ]);

        stripeData = { customer, paymentMethods: paymentMethods.data };
      } catch (error) {
        console.error("Error fetching Stripe data:", error);
      }
    }

    return NextResponse.json({ stripeData });
  } catch (error) {
    console.error("Fetch billing settings error:", error);
    return NextResponse.json(
      { error: "Failed to fetch billing settings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { action, paymentMethodId, billingAddress } = await request.json();

    if (action === "add_payment_method") {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
      });

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      let customerId = user.stripeCustomerId;

      // Create Stripe customer if doesn't exist
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          metadata: { userId: user.id },
        });

        customerId = customer.id;
        await prisma.user.update({
          where: { id: user.id },
          data: { stripeCustomerId: customerId },
        });
      }

      // Attach payment method to customer
      await stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });

      return NextResponse.json({ message: "Payment method added successfully" });
    }

    if (action === "remove_payment_method") {
      await stripe.paymentMethods.detach(paymentMethodId);
      return NextResponse.json({ message: "Payment method removed successfully" });
    }

    if (action === "update_billing_address") {
      const user = await prisma.user.findUnique({
        where: { id: session.user.id },
      });

      if (user?.stripeCustomerId) {
        await stripe.customers.update(user.stripeCustomerId, {
          address: billingAddress,
        });
      }

      return NextResponse.json({ message: "Billing address updated successfully" });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Update billing settings error:", error);
    return NextResponse.json(
      { error: "Failed to update billing settings" },
      { status: 500 }
    );
  }
}