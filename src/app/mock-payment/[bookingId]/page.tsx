// src/app/mock-payment/[bookingId]/page.tsx
"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function MockPaymentPage({ params }: { params: { bookingId: string } }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [processing, setProcessing] = useState(false);
  
  const amount = parseFloat(searchParams.get("amount") || "0");
  const mentorName = searchParams.get("mentor") || "Mentor";

  const handlePayment = async (success: boolean) => {
    setProcessing(true);
    
    // Simulate payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    if (success) {
      // Simulate successful payment webhook
      await fetch("/api/webhooks/mock-stripe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "checkout.session.completed",
          data: {
            object: {
              id: `cs_mock_${Date.now()}`,
              payment_intent: `pi_mock_${Date.now()}`,
              amount_total: amount * 100,
              metadata: {
                bookingId: params.bookingId,
              },
            },
          },
        }),
      });
      
      router.push(`/bookings/${params.bookingId}/success`);
    } else {
      router.push(`/bookings/${params.bookingId}/cancel`);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Complete Payment</h1>
          <p className="text-gray-600">
            This is a simulated payment page for development
          </p>
        </div>
        
        <div className="border rounded-lg p-4 mb-6">
          <h3 className="font-semibold mb-2">Session Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Mentor:</span>
              <span>{mentorName}</span>
            </div>
            <div className="flex justify-between font-semibold border-t pt-2">
              <span>Total:</span>
              <span>{formatCurrency(amount)}</span>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button 
            onClick={() => handlePayment(true)} 
            disabled={processing} 
            className="w-full bg-green-600 text-white py-3 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
          >
            {processing ? (
              <div className="flex items-center justify-center">
                <svg className="w-4 h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Processing Payment...
              </div>
            ) : (
              'Complete Payment'
            )}
          </button>
          
          <button 
            onClick={() => handlePayment(false)} 
            disabled={processing} 
            className="w-full bg-gray-300 text-gray-700 py-3 px-4 rounded-md hover:bg-gray-400 disabled:opacity-50 transition-colors"
          >
            Cancel Payment
          </button>
        </div>

        <p className="text-xs text-gray-500 mt-4 text-center">
          This is a demo payment page. In production, this would be handled by Stripe.
        </p>
      </div>
    </div>
  );
}