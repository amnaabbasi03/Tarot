"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import ActionButton from "./ActionButton";
import { useRouter } from "next/navigation";

interface PaymentModalProps {
  title?: string;
  subtitle?: string;
  price?: string;
  description?: string;
  onPay?: () => void;
  onClose?: () => void;
  isVisible?: boolean;
}

const PaymentModal: React.FC<PaymentModalProps> = ({
  title = "Unlock more questions with $1",
  price = "$1",
  subtitle = "For just $1, you can access 3 more questions.",
  description = "Validity of 7 days!",
  onPay,
  onClose,
  isVisible = true,
}) => {
  const router = useRouter();
  if (!isVisible) return null;
  const handleSignupClick = () => {
    onClose?.();
    // router.push("/auth");
  };
  return (
    <div className="fixed inset-0  flex items-center justify-center bg-[#17120A17] backdrop-blur-md px-4 py-4 sm:px-8 sm:py-8 lg:px-16 lg:py-12 z-50">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative w-full max-w-[1280px] h-auto bg-[#17120A] rounded-[32px] lg:rounded-[64px] overflow-auto"
        style={{
          maxHeight: "90vh",
        }}
      >
        {/* Main content container with padding and gap */}
        <div className="w-full min-h-[500px] md:min-h-[600px] lg:min-h-[700px] p-6 sm:p-8 md:p-10 lg:p-16 flex flex-col lg:flex-row items-center justify-center gap-6 md:gap-8 lg:gap-[84px]">
          {/* Left image - 30% opacity - 35% width - smaller and blurred */}
          <div className="flex-shrink-0 w-[200px] sm:w-[250px] lg:w-[35%] lg:max-w-[350px] lg:self-center">
            <div
              className="relative w-full rounded-[21px] overflow-hidden bg-[#1A1410]"
              style={{
                aspectRatio: "381.7972106933594/672.0000610351562",
              }}
            >
              <Image
                src="/images/fortuneWheel.svg"
                alt="Tarot card"
                fill
                className="object-cover blur-sm"
                style={{ opacity: 0.3 }}
              />
            </div>
          </div>

          {/* Right content box - 65% width */}
          <div className="flex-shrink-0 w-full lg:w-[65%] max-w-[500px] lg:max-w-none rounded-[21px] flex flex-col justify-center items-start lg:self-center space-y-3 sm:space-y-4 md:space-y-6 lg:space-y-8 py-4">
            {/* Title */}

            <h3
              className="text-2xl sm:text-3xl md:text-[48px] text-[#CA9E4A] font-extralight leading-[100%]"
              style={{
                fontFamily: "var(--font-josefin)",
                fontWeight: 200,
                letterSpacing: "0%",
              }}
            >
              Unlock more <br /> questions with $1
            </h3>

            {/* Subtitle and description */}
            <div
              className="text-sm md:text-xl font-normal leading-[31px] text-[#D2C8E0]"
              style={{ fontFamily: "var(--font-josefin)" }}
            >
              For just <span className="font-bold">$1</span>, you can access 3 more questions.
              <br /> Validity of 7 days!
            </div>

            {/* Button */}
            <div className="flex justify-start">
              <button
                onClick={handleSignupClick}
                className="w-[157px] h-[42px] px-[18px] py-[12px] rounded-[40px] flex items-center justify-center text-[#2E2514] font-semibold bg-[#CA9E4A] hover:scale-95 transition-transform duration-150 ease-in-out"
              >
                Sign Up & Pay
              </button>
            </div>

            {/* Payment icons section */}
            <div className="flex flex-col items-start" style={{ fontFamily: "var(--font-josefin)" }}>
              <span
                className="mb-3 text-gray-300"
                style={{
                  fontWeight: 200,
                  fontSize: "13px",
                  lineHeight: "31px",
                  letterSpacing: "0%",
                }}
              >
                Secure Payments via trusted gateways
              </span>
              <div
                className="flex items-center gap-4 sm:gap-8 bg-white/10 rounded-[12px]"
                style={{
                  width: "100%",
                  maxWidth: "320px",
                  height: "56px",
                  paddingTop: "12px",
                  paddingRight: "16px",
                  paddingBottom: "12px",
                  paddingLeft: "16px",
                }}
              >
                <Image
                  src="/images/paymentIcons/PayPal.svg"
                  alt="paypal"
                  width={32}
                  height={32}
                  className="flex-shrink-0"
                />
                <Image
                  src="/images/paymentIcons/GooglePay.svg"
                  alt="google-pay"
                  width={32}
                  height={32}
                  className="flex-shrink-0"
                />
                <Image
                  src="/images/paymentIcons/ApplePay.svg"
                  alt="apple-pay"
                  width={32}
                  height={32}
                  className="flex-shrink-0"
                />
                <Image
                  src="/images/paymentIcons/MasterCard.svg"
                  alt="mastercard"
                  width={32}
                  height={32}
                  className="flex-shrink-0"
                />
                <Image
                  src="/images/paymentIcons/Visa.svg"
                  alt="visa"
                  width={32}
                  height={32}
                  className="flex-shrink-0"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Optional close button */}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-6 w-9 h-9 flex items-center justify-center text-[#D2C8E0] hover:text-[#E5C68B] transition-colors z-10 bg-black/40 rounded-full"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M18 6L6 18M6 6L18 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
      </motion.div>
    </div>
  );
};

export default PaymentModal;
