"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { createSetupIntent, getSavedCards, chargePaymentMethod } from "@/lib/stripeHandlers";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { toast } from "react-toastify";
import { useModal } from "@/lib/ModalContext";
import { useQuota } from "@/lib/QuotaContext";
import { fetchUserQuota } from "@/lib/userHandlers";
import { decrementQuota } from "@/lib/firebase";

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "");

// Stripe Element appearance configuration for dark theme
const stripeElementAppearance = {
  theme: "night" as const,
  variables: {
    colorPrimary: "#ca9e4a",
    colorBackground: "#1a1a1a",
    colorText: "#d2c8e0",
    colorDanger: "#df1b41",
    fontFamily: "Josefin Sans, sans-serif",
    spacingUnit: "4px",
    borderRadius: "12px",
    colorTextPlaceholder: "#9ca3af",
  },
  rules: {
    ".Label": {
      color: "#d2c8e0",
      fontSize: "14px",
      fontWeight: "500",
      marginBottom: "8px",
    },
    ".Input": {
      backgroundColor: "rgba(210, 200, 224, 0.05)",
      border: "1px solid rgba(210, 200, 224, 0.2)",
      boxShadow: "none",
      padding: "12px",
      color: "#d2c8e0",
    },
    ".Input:focus": {
      border: "1px solid #ca9e4a",
      boxShadow: "0 0 0 1px #ca9e4a",
    },
    ".Input::placeholder": {
      color: "#9ca3af",
    },
    ".Tab": {
      backgroundColor: "rgba(210, 200, 224, 0.05)",
      border: "1px solid rgba(210, 200, 224, 0.2)",
      color: "#d2c8e0",
    },
    ".Tab:hover": {
      backgroundColor: "rgba(202, 158, 74, 0.1)",
      border: "1px solid rgba(202, 158, 74, 0.3)",
    },
    ".Tab--selected": {
      backgroundColor: "rgba(202, 158, 74, 0.2)",
      border: "1px solid #ca9e4a",
      color: "#ca9e4a",
    },
    ".Text": {
      color: "#d2c8e0",
    },
    ".Text--text": {
      color: "#9ca3af",
    },
  },
};

const PaymentForm = ({
  clientSecret,
  onSaved,
  chargePaymentMethod,
  selectedCard,
  handlePayWithSavedCard,
  isProcessingSavedCard,
  onSuccess,
}: {
  clientSecret: string;
  onSaved?: () => void;
  chargePaymentMethod: (paymentMethodId: string, amount: number) => Promise<any>;
  selectedCard: string | null;
  handlePayWithSavedCard: (paymentMethodId: string) => Promise<void>;
  isProcessingSavedCard: boolean;
  onSuccess?: () => void;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState("");
  const [saveForLater, setSaveForLater] = useState(true);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    // If a saved card is selected, use that instead of processing new card
    if (selectedCard) {
      await handlePayWithSavedCard(selectedCard);
      return;
    }

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    // Use confirmSetup when creating a payment method via a SetupIntent so we can save the card for later
    const result: any = await stripe.confirmSetup({
      elements,
      redirect: "if_required", // Only redirect if required by the bank (for 3D Secure)
      confirmParams: {
        return_url: `${window.location.origin}/success`,
      },
    });

    const error = result?.error;
    const setupIntent = result?.setupIntent;

    if (error) {
      setMessage(error.message || "An unexpected error occurred.");
      setIsProcessing(false);
    } else if (setupIntent) {
      setMessage("Payment method setup successful!");
      try {
        const setupIntentId = setupIntent.id;
        const paymentMethodId = setupIntent.payment_method;

        // For new cards, we need to charge the payment method directly
        // since SetupIntent only sets up the payment method but doesn't charge
        if (paymentMethodId) {
          // Use the charge API to actually process the payment
          const chargeResponse = await chargePaymentMethod(paymentMethodId, 1);

          if (chargeResponse.status === "success" || chargeResponse.statusCode === 200) {
            setMessage("Payment successful!");
            toast.success("Payment completed successfully!");
            setIsProcessing(false);
            onSuccess?.();
          } else {
            setMessage(chargeResponse.message || "Payment failed. Please try again.");
            toast.error(chargeResponse.message || "Payment failed. Please try again.");
            setIsProcessing(false);
          }
        } else {
          setMessage("Payment method setup failed. Please try again.");
          toast.error("Payment method setup failed. Please try again.");
          setIsProcessing(false);
        }

        // Refresh saved cards list if card was saved
        if (saveForLater) {
          onSaved?.();
        }
      } catch (err: any) {
        console.error("Error processing payment:", err);
        setMessage(err?.message || "Payment failed. Please try again.");
        toast.error(err?.message || "Payment failed. Please try again.");
        setIsProcessing(false);
      }
    } else {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-gradient-to-br from-primaryMain/5 to-black/40 backdrop-blur-md p-6 rounded-2xl border border-primaryMain/30 shadow-xl">
        {/* 
          NOTE: If you see "Visa Card •••• 4242" in a white box above this form,
          that's Stripe Link - a separate payment method from your saved cards.
          
          Stripe Link automatically detects cards saved with Link across ANY website.
          To completely disable it, you would need to:
          1. Contact Stripe support to disable Link for your account, OR
          2. Use the Payment Intents API without PaymentElement
          
          The saved cards section below is YOUR app's saved cards (from your database).
        */}
        <PaymentElement
          options={{
            layout: "tabs",
            wallets: {
              applePay: "never",
              googlePay: "never",
            },
            // Simplified options to avoid billing address conflicts
          }}
        />
      </div>
      <div className="flex items-center space-x-3">
        <input
          id="saveForLater"
          type="checkbox"
          checked={saveForLater}
          onChange={(e) => setSaveForLater(e.target.checked)}
          className="h-4 w-4 rounded border-primaryMain text-secondaryMain focus:ring-secondaryMain"
        />
        <label htmlFor="saveForLater" className="text-primaryMain/70 text-sm">
          Save card for faster checkouts
        </label>
      </div>
      <button
        disabled={!stripe || isProcessing || isProcessingSavedCard}
        className="w-full py-4 bg-gradient-to-r from-secondaryMain to-secondaryMain/90 hover:from-secondaryMain/90 hover:to-secondaryMain/80 disabled:opacity-50 disabled:cursor-not-allowed text-tertiary font-semibold rounded-2xl shadow-2xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-secondaryMain/50 text-lg tracking-wide"
        style={{ fontFamily: "var(--font-josefin)" }}
      >
        {isProcessing || isProcessingSavedCard ? (
          <div className="flex items-center justify-center space-x-3">
            <div className="inline-block animate-spin rounded-full h-5 w-5 border-2 border-t-transparent border-tertiary"></div>
            <span>Processing Payment...</span>
          </div>
        ) : (
          <span className="flex items-center justify-center space-x-2">
            <span>✨</span>
            <span>Pay Now - $1.00</span>
            <span>✨</span>
          </span>
        )}
      </button>
      {message && (
        <div
          className={`p-4 rounded-2xl text-center backdrop-blur-sm animate-in fade-in slide-in-from-top-2 duration-300 ${
            message.includes("successful")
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

const StripePaymentModal: React.FC = () => {
  const { isStripeModalOpen, setIsStripeModalOpen, setIsPaymentModalOpen } = useModal();
  const { setGlobalQuota } = useQuota();
  const router = useRouter();
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [setupIntentId, setSetupIntentId] = useState<string | null>(null);
  const [savedCards, setSavedCards] = useState<any[] | null>(null);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [isProcessingSavedCard, setIsProcessingSavedCard] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (!isStripeModalOpen) return;

    // Reset state for fresh modal open
    setClientSecret(null);
    setSetupIntentId(null);
    setError("");
    setIsSuccess(false);
    setSelectedCard(null);

    const createPaymentIntent = async () => {
      setIsLoading(true);
      try {
        // Call backend SetupIntent route which expects Authorization: Bearer <firebase_id_token>
        const response = await createSetupIntent();
        setClientSecret(response.clientSecret || (response as any)?.data?.clientSecret || null);
        setSetupIntentId(response.setupIntentId || (response as any)?.data?.setupIntentId || null);
      } catch (err: any) {
        toast.error(err?.message || "Failed to initialize payment. Please try again.");
        setError("Failed to initialize payment. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    createPaymentIntent();
  }, [isStripeModalOpen]);

  const loadSavedCards = async () => {
    try {
      const data = (await getSavedCards()) as any;
      setSavedCards(
        data?.data?.cards ||
          data?.cards ||
          data?.paymentMethods ||
          data?.data ||
          data?.payment_methods ||
          []
      );
    } catch (err) {
      console.error("Failed to fetch saved cards", err);
    }
  };

  useEffect(() => {
    if (isStripeModalOpen) {
      loadSavedCards();
    }
  }, [isStripeModalOpen]);

  // Check for payment success on modal open (user returning from Stripe)
  useEffect(() => {
    if (isStripeModalOpen && !isSuccess) {
      const urlParams = new URLSearchParams(window.location.search);
      const paymentIntent = urlParams.get("payment_intent");
      const setupIntent = urlParams.get("setup_intent");

      if (paymentIntent || setupIntent) {
        // Clear URL params
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);

        // Handle successful payment
        handlePaymentSuccess();
      }
    }
  }, [isStripeModalOpen, isSuccess]);

  const handlePaymentSuccess = async () => {
    try {
      const quotaResponse = await fetchUserQuota(setGlobalQuota);
      setIsSuccess(true);

      // Auto-close after 3 seconds
      setTimeout(() => {
        setIsStripeModalOpen(false);
        setIsPaymentModalOpen(false);
        setIsSuccess(false);
      }, 3000);
    } catch (error) {
      console.error("Failed to update quota:", error);
    }
  };

  const handlePayWithSavedCard = async (paymentMethodId: string) => {
    if (!paymentMethodId) return;

    setIsProcessingSavedCard(true);
    try {
      // Create payment intent with the selected payment method
      const response = (await chargePaymentMethod(paymentMethodId, 1)) as any;

      if (
        response?.status === "success" ||
        response?.statusCode === 200 ||
        response?.success ||
        response?.data?.success
      ) {
        toast.success("Payment successful!");
        await handlePaymentSuccess();
      } else {
        toast.error(response?.message || "Payment failed. Please try again.");
      }
    } catch (err: any) {
      toast.error(err?.message || "Payment failed. Please try again.");
    } finally {
      setIsProcessingSavedCard(false);
    }
  };

  const handleClose = () => {
    setIsStripeModalOpen(false);
    // Reset state when closing
    setClientSecret(null);
    setSetupIntentId(null);
    setError("");
    setIsSuccess(false);
    setSelectedCard(null);
  };

  if (!isStripeModalOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#0a170b17] backdrop-blur-md px-4 py-4 sm:px-8 sm:py-8 lg:px-16 lg:py-12 z-50">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.3 }}
        className="relative w-full max-w-[1400px] mx-auto bg-[#17120A] rounded-[32px] lg:rounded-[64px] overflow-hidden border border-[#291E09]/30 shadow-2xl"
        style={{ maxHeight: "90vh", overflowY: "auto" }}
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-5 right-8 text-[#7F6B44] text-[24px] md:text-[28px] hover:text-[#CA9E4A] transition-colors z-10"
        >
          ✕
        </button>

        {/* Content */}
        <div className="p-2 sm:p-8 lg:p-12">
          {isSuccess ? (
            /* Success Content */
            <div className="space-y-6 min-h-[50vh] flex flex-col items-center justify-center text-center">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-secondaryMain/20 blur-2xl rounded-full"></div>
                <div className="relative text-6xl md:text-7xl">🎉</div>
              </div>
              <div>
                <h2
                  className="text-3xl md:text-4xl font-light text-primaryMain mb-4 tracking-wide"
                  style={{ fontFamily: "var(--font-josefin)" }}
                >
                  Payment Successful!
                </h2>
                <p className="text-primaryMain/70 text-lg font-light mb-6">
                  Your cosmic journey awaits. You now have access to unlimited readings.
                </p>
                <p className="text-secondaryMain text-base font-light">
                  Redirecting you to your reading in a moment...
                </p>
              </div>
              <div className="flex justify-center">
                <div className="inline-block animate-spin rounded-full h-6 w-6 border-2 border-primaryMain/30 border-t-secondaryMain"></div>
              </div>
            </div>
          ) : (
            <>
              {/* Top Section: Header with Icon and Pricing */}
              <div className="max-w-6xl mx-auto mb-8">
                <div className="text-center mb-8">
                  {/* Mystical Icon */}
                  {/* <div className="flex justify-center mb-6">
                    <div className="relative">
                      <div className="absolute inset-0 bg-secondaryMain/20 blur-2xl rounded-full"></div>
                      <div className="relative text-5xl md:text-6xl">🔮</div>
                    </div>
                  </div> */}

                  {/* Main Heading */}
                  <h2
                    className="text-3xl md:text-5xl font-light text-primaryMain mb-3 tracking-wide"
                    style={{ fontFamily: "var(--font-josefin)" }}
                  >
                    Unlock Your
                    <span className="ml-2 text-secondaryMain mt-2">Cosmic Journey</span>
                  </h2>

                  {/* Inline Pricing Info */}
                  {/* <div className="inline-flex items-center space-x-6 bg-gradient-to-r from-secondaryMain/10 via-primaryMain/5 to-secondaryMain/10 px-8 py-4 rounded-2xl border border-secondaryMain/30 backdrop-blur-sm">
                    <div className="flex items-baseline space-x-2">
                      <span
                        className="text-3xl md:text-4xl font-bold text-secondaryMain"
                        style={{ fontFamily: "var(--font-josefin)" }}
                      >
                        $1
                      </span>
                      <span className="text-primaryMain/60 text-sm">USD</span>
                    </div>
                    <div className="h-8 w-px bg-primaryMain/20"></div>
                    <div className="flex items-center space-x-4 text-primaryMain/80 text-sm">
                      <span className="flex items-center space-x-1">
                        <span>✨</span>
                        <span>3 Questions</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <span>🌙</span>
                        <span>3 Follow-ups</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <span>🎴</span>
                        <span>AI Insights</span>
                      </span>
                    </div>
                  </div> */}
                </div>
              </div>

              {/* Main Content: Two Column Layout */}
              <div className="max-w-6xl mx-auto">
                <div className="bg-black/40 backdrop-blur-xl border border-primaryMain/30 rounded-3xl shadow-[0_0_60px_rgba(181,171,196,0.15)] overflow-hidden">
                  <div className="p-6 md:p-10">
                    {isLoading && (
                      <div className="text-center py-16">
                        <div className="inline-block relative">
                          <div className="absolute inset-0 bg-secondaryMain/20 blur-xl rounded-full animate-pulse"></div>
                          <div className="relative inline-block animate-spin rounded-full h-12 w-12 border-4 border-primaryMain/30 border-t-secondaryMain"></div>
                        </div>
                        <p className="text-primaryMain mt-6 font-light text-lg">
                          Preparing your gateway...
                        </p>
                      </div>
                    )}

                    {error && (
                      <div className="bg-red-500/10 border border-red-400/40 backdrop-blur-sm p-6 rounded-2xl mb-6 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="flex items-start space-x-3">
                          <span className="text-2xl">⚠️</span>
                          <div>
                            <p className="text-red-300 font-semibold mb-1">
                              Payment Initialization Failed
                            </p>
                            <p className="text-red-300/80 text-sm">{error}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Two Column Grid: Saved Cards | New Card Form */}
                    {!isLoading && !error && (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Left Column: Saved Cards */}
                        {savedCards && savedCards.length > 0 && (
                          <div className="space-y-4">
                            <div className="flex items-center justify-between mb-2">
                              <h3
                                className="text-2xl font-medium text-primaryMain flex items-center space-x-2"
                                style={{ fontFamily: "var(--font-josefin)" }}
                              >
                                <span>💳</span>
                                <span>Saved Cards</span>
                              </h3>
                              <span className="text-secondaryMain/80 text-xs font-light px-3 py-1 bg-secondaryMain/10 rounded-full border border-secondaryMain/30">
                                Fast Checkout
                              </span>
                            </div>

                            {/* Scrollable Cards Container */}
                            <div className="max-h-[450px] overflow-y-auto pr-2 space-y-3">
                              {savedCards.map((pm: any) => (
                                <div
                                  key={pm.id}
                                  className={`group relative bg-gradient-to-br from-primaryMain/8 to-black/30 backdrop-blur-sm p-5 rounded-xl border transition-all duration-300 cursor-pointer ${
                                    selectedCard === pm.id
                                      ? "border-secondaryMain shadow-lg shadow-secondaryMain/20 bg-secondaryMain/5"
                                      : "border-primaryMain/25 hover:border-primaryMain/50 hover:shadow-md hover:shadow-primaryMain/10"
                                  }`}
                                  onClick={() => setSelectedCard(pm.id)}
                                >
                                  <div className="flex items-center space-x-4">
                                    {/* Radio Button */}
                                    <div
                                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                                        selectedCard === pm.id
                                          ? "border-secondaryMain bg-secondaryMain"
                                          : "border-primaryMain/40 group-hover:border-primaryMain/60"
                                      }`}
                                    >
                                      {selectedCard === pm.id && (
                                        <svg
                                          className="w-3 h-3 text-tertiary"
                                          fill="currentColor"
                                          viewBox="0 0 20 20"
                                        >
                                          <path
                                            fillRule="evenodd"
                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                            clipRule="evenodd"
                                          />
                                        </svg>
                                      )}
                                    </div>

                                    {/* Card Info */}
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center space-x-2 mb-1">
                                        <span className="text-2xl">
                                          {pm.card?.brand === "visa"
                                            ? "💳"
                                            : pm.card?.brand === "mastercard"
                                            ? "💳"
                                            : "💳"}
                                        </span>
                                        <span className="text-primaryMain font-semibold text-base">
                                          {pm.card?.brand?.charAt(0).toUpperCase() +
                                            pm.card?.brand?.slice(1)}
                                        </span>
                                        <span className="text-primaryMain/70 font-mono text-sm">
                                          •••• {pm.card?.last4}
                                        </span>
                                      </div>
                                      <div className="text-primaryMain/60 text-xs flex items-center space-x-3">
                                        <span>
                                          Exp: {pm.card?.exp_month}/{pm.card?.exp_year}
                                        </span>
                                        {pm.billing_details?.email && (
                                          <>
                                            <span>•</span>
                                            <span className="truncate hidden sm:inline">
                                              {pm.billing_details.email}
                                            </span>
                                          </>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Selected Indicator */}
                                  {selectedCard === pm.id && (
                                    <div className="absolute top-3 right-3">
                                      <div className="bg-secondaryMain/20 rounded-full p-1.5">
                                        <svg
                                          className="w-3 h-3 text-secondaryMain"
                                          fill="currentColor"
                                          viewBox="0 0 20 20"
                                        >
                                          <path
                                            fillRule="evenodd"
                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                            clipRule="evenodd"
                                          />
                                        </svg>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Right Column: New Card Form */}
                        <div
                          className={`space-y-4 ${
                            savedCards && savedCards.length > 0 ? "" : "lg:col-span-2"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <h3
                              className="text-2xl font-medium text-primaryMain flex items-center space-x-2"
                              style={{ fontFamily: "var(--font-josefin)" }}
                            >
                              <span>✨</span>
                              <span>
                                {savedCards && savedCards.length > 0
                                  ? "Add New Card"
                                  : "Payment Details"}
                              </span>
                            </h3>
                            {savedCards && savedCards.length > 0 && (
                              <span className="text-primaryMain/60 text-xs font-light">
                                Save for future use
                              </span>
                            )}
                          </div>

                          {clientSecret && (
                            <Elements
                              stripe={stripePromise}
                              options={{ clientSecret, appearance: stripeElementAppearance }}
                            >
                              <PaymentForm
                                clientSecret={clientSecret}
                                onSaved={loadSavedCards}
                                chargePaymentMethod={chargePaymentMethod}
                                selectedCard={selectedCard}
                                handlePayWithSavedCard={handlePayWithSavedCard}
                                isProcessingSavedCard={isProcessingSavedCard}
                                onSuccess={handlePaymentSuccess}
                              />
                            </Elements>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Trust Badge */}
                    <div className="flex items-center justify-center space-x-2 text-primaryMain/50 text-xs mt-8">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span className="font-light">
                        Secured by Stripe • Your payment info is encrypted
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default StripePaymentModal;
