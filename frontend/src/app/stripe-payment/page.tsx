"use client";

import { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import ScreenLayout from "@/components/ScreenLayout";
import { apiClient } from "@/lib/api";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { toast } from "react-toastify";

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "");

const PaymentForm = ({ clientSecret }: { clientSecret: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/success`,
      },
    });

    if (error) {
      setMessage(error.message || "An unexpected error occurred.");
    } else {
      setMessage("Payment succeeded!");
    }

    setIsProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="bg-black/30 backdrop-blur-md p-6 rounded-2xl border border-primaryMain/40 shadow-xl">
        <PaymentElement
          options={{
            layout: "tabs",
          }}
        />
      </div>
      <button
        disabled={!stripe || isProcessing}
        className="w-full py-4 bg-gradient-to-r from-secondaryMain to-secondaryMain/90 hover:from-secondaryMain/90 hover:to-secondaryMain/80 disabled:opacity-50 disabled:cursor-not-allowed text-tertiary font-semibold rounded-2xl shadow-2xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-secondaryMain/50 text-lg tracking-wide"
        style={{ fontFamily: "var(--font-josefin)" }}
      >
        {isProcessing ? (
          <div className="flex items-center justify-center space-x-3">
            <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-t-transparent border-tertiary"></div>
            <span>Processing Payment...</span>
          </div>
        ) : (
          <span className="flex items-center justify-center space-x-2">
            <span>✨</span>
            <span>Complete Payment - $1.00</span>
            <span>✨</span>
          </span>
        )}
      </button>
      {message && (
        <div
          className={`p-4 rounded-2xl text-center backdrop-blur-sm animate-in fade-in slide-in-from-top-2 duration-300 ${
            message.includes("succeeded")
              ? "bg-green-500/10 border border-green-400/40 text-green-300"
              : "bg-red-500/10 border border-red-400/40 text-red-300"
          }`}
        >
          {message}
        </div>
      )}
    </form>
  );
};

const StripePaymentPage = () => {
  const router = useRouter();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const hasCreatedPaymentIntent = useRef(false);
  useEffect(() => {
    const token = Cookies.get("auth_token");
    if (!token) {
      router.push("/auth");
    }
  }, [router]);

  useEffect(() => {
    if (hasCreatedPaymentIntent.current) return;
    const createPaymentIntent = async () => {
      try {
        const response = await apiClient.post("/api/payment/create-payment-intent", {
          amount: 1,
          currency: "usd",
        });
        setClientSecret(response.data.clientSecret);
      } catch (err: any) {
        toast.error(err?.message || "Failed to initialize payment. Please try again.");
        // console.error("Error creating payment intent:", err);
        setError("Failed to initialize payment. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    createPaymentIntent();
    hasCreatedPaymentIntent.current = true;
  }, []);

  return (
    <ScreenLayout headerText="Unlock Your Reading" showHeader={true}>
      <div className="flex items-center justify-center min-h-screen px-4 py-12 md:px-6 md:py-16">
        {/* Main Container */}
        <div className="bg-black/50 backdrop-blur-md border border-primaryMain/40 rounded-3xl shadow-[0_0_50px_rgba(181,171,196,0.15)] w-full max-w-6xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-0">
            {/* Left Section: Payment Info - Takes up 2 columns */}
            <div className="lg:col-span-2 p-8 md:p-12 flex flex-col justify-center bg-gradient-to-br from-primaryMain/5 to-secondaryMain/5 border-r border-primaryMain/20">
              {/* Mystical Icon */}
              <div className="flex justify-center mb-8">
                <div className="relative">
                  <div className="absolute inset-0 bg-secondaryMain/20 blur-2xl rounded-full"></div>
                  <div className="relative text-6xl md:text-7xl">🔮</div>
                </div>
              </div>

              <div className="text-center mb-8">
                <h2
                  className="text-4xl md:text-5xl font-light text-primaryMain mb-4 tracking-wide"
                  style={{ fontFamily: "var(--font-josefin)" }}
                >
                  Unlock Your
                  <span className="block text-secondaryMain mt-2">Cosmic Journey</span>
                </h2>
                <p className="text-primaryMain/80 text-lg font-light">
                  Dive deeper into the mysteries that await
                </p>
              </div>

              {/* Pricing Card */}
              <div className="bg-gradient-to-br from-secondaryMain/10 via-primaryMain/10 to-transparent p-8 rounded-2xl border border-secondaryMain/50 backdrop-blur-sm shadow-xl mb-8 relative overflow-hidden">
                {/* Decorative corner accents */}
                <div className="absolute top-0 right-0 w-20 h-20 bg-secondaryMain/10 rounded-bl-full"></div>
                <div className="absolute bottom-0 left-0 w-20 h-20 bg-primaryMain/10 rounded-tr-full"></div>

                <div className="relative z-10">
                  <div className="text-center mb-6">
                    <div className="inline-block">
                      <span
                        className="text-5xl md:text-6xl font-bold text-secondaryMain"
                        style={{ fontFamily: "var(--font-josefin)" }}
                      >
                        $1
                      </span>
                      <span className="text-primaryMain/60 text-xl ml-2">USD</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-start space-x-3">
                      <span className="text-secondaryMain text-xl flex-shrink-0 mt-1">✨</span>
                      <p className="text-primaryMain/90 text-base leading-relaxed">
                        <strong className="text-primaryMain">3 Questions</strong> - Explore multiple
                        paths
                      </p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <span className="text-secondaryMain text-xl flex-shrink-0 mt-1">🌙</span>
                      <p className="text-primaryMain/90 text-base leading-relaxed">
                        <strong className="text-primaryMain">3 Follow-up Draws</strong> per question
                      </p>
                    </div>
                    <div className="flex items-start space-x-3">
                      <span className="text-secondaryMain text-xl flex-shrink-0 mt-1">🎴</span>
                      <p className="text-primaryMain/90 text-base leading-relaxed">
                        <strong className="text-primaryMain">AI-Powered</strong> personalized insights
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trust Badge */}
              <div className="flex items-center justify-center space-x-2 text-primaryMain/60 text-sm">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="font-light">Secure & Private Payment</span>
              </div>
            </div>

            {/* Right Section: Stripe Payment Form - Takes up 3 columns */}
            <div className="lg:col-span-3 p-8 md:p-12 flex flex-col justify-center">
              <h3
                className="text-3xl font-light text-primaryMain mb-3 text-center"
                style={{ fontFamily: "var(--font-josefin)" }}
              >
                Complete Your
                <span className="block text-secondaryMain mt-1">Sacred Transaction</span>
              </h3>
              <p className="text-primaryMain/70 text-center mb-10 font-light">
                Enter your payment details below
              </p>

              {isLoading && (
                <div className="text-center py-16">
                  <div className="inline-block relative">
                    <div className="absolute inset-0 bg-secondaryMain/20 blur-xl rounded-full animate-pulse"></div>
                    <div className="relative inline-block animate-spin rounded-full h-12 w-12 border-4 border-primaryMain/30 border-t-secondaryMain"></div>
                  </div>
                  <p className="text-primaryMain mt-6 font-light text-lg">Preparing your gateway...</p>
                </div>
              )}

              {error && (
                <div className="bg-red-500/10 border border-red-400/40 backdrop-blur-sm p-6 rounded-2xl mb-6 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex items-start space-x-3">
                    <span className="text-2xl">⚠️</span>
                    <div>
                      <p className="text-red-300 font-semibold mb-1">Payment Initialization Failed</p>
                      <p className="text-red-300/80 text-sm">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {clientSecret && (
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <PaymentForm clientSecret={clientSecret} />
                </Elements>
              )}
            </div>
          </div>
        </div>
      </div>
    </ScreenLayout>
  );
};

export default StripePaymentPage;
