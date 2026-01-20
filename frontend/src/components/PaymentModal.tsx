"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import ActionButton from "./ActionButton";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { useModal } from "@/lib/ModalContext";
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
  const { openAuthModal, setIsStripeModalOpen } = useModal();

  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Check auth session after mount
    const authSession = Cookies.get("auth_session");
    setIsAuthenticated(!!authSession);
  }, []);

  if (!isVisible) return null;

  const handleSignupClick = () => {
    openAuthModal("signup");
  };

  const handlePaymentClick = () => {
    setIsStripeModalOpen(true);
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
        <div className="w-full min-h-[400px] md:min-h-[600px] lg:min-h-[700px] p-4 sm:p-6 md:p-10 lg:p-16 flex flex-col lg:flex-row items-center justify-center gap-4 md:gap-8 lg:gap-[84px]">
          {/* Left image - 30% opacity - 35% width - smaller and blurred */}
          <div className="flex-shrink-0 w-[120px] md:w-[200px] lg:w-[35%] lg:max-w-[350px] lg:self-center">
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

            <h1 className="text-3xl sm:text-4xl lg:text-5xl text-[#CA9E4A] font-light leading-[100%]">
              Unlock more <br /> questions with $1
            </h1>
            {/* Subtitle and description */}
            <div className="text-sm md:text-base font-light font-noto leading-[28px] text-[#E5E3DC]">
              For just <span className="font-bold">$1</span>, you can access 3 more questions.
              <br /> Validity of 7 days!
            </div>

            {/* Button */}
            <div className="flex justify-start">
              <button
                onClick={isAuthenticated ? handlePaymentClick : handleSignupClick}
                className="w-[157px] h-[42px] px-[18px] py-[12px] rounded-[40px] flex items-center justify-center text-[#2E2514] font-semibold bg-[#CA9E4A] hover:scale-95 transition-transform duration-150 ease-in-out"
              >
                {isAuthenticated ? "Go to Payment" : "Sign Up & Pay"}
              </button>
            </div>

            {/* Payment icons section */}
            <div className="flex flex-col items-start text-shadow-custom w-full">
              <span
                className="mb-3 text-[#E5E3DC]"
                style={{
                  fontWeight: 200,
                  fontSize: "12px",
                  lineHeight: "18px",
                  letterSpacing: "0%",
                }}
              >
                Secure Payments via trusted gateways
              </span>
              <div className="flex flex-wrap items-center gap-2 sm:gap-[7px] w-full sm:w-[370px] h-auto sm:h-[45px] p-2 sm:p-[6px] rounded-[12px]">
                <div className="flex items-center justify-center flex-shrink-0 w-[56px] sm:w-[66px] h-[30px] sm:h-[33px] pt-1 pb-1 bg-[#E5E3DC] rounded-[4px]">
                  <Image
                    src="/images/paymentIcons/PayPal.svg"
                    alt="paypal"
                    width={26}
                    height={25}
                    className="flex-shrink-0"
                  />
                </div>
                <div className="flex items-center justify-center flex-shrink-0 w-[56px] sm:w-[66px] h-[30px] sm:h-[33px] pt-1 pb-1 bg-[#E5E3DC] rounded-[4px]">
                  <Image
                    src="/images/paymentIcons/GooglePay.svg"
                    alt="google-pay"
                    width={26}
                    height={25}
                    className="flex-shrink-0"
                  />
                </div>
                <div className="flex items-center justify-center flex-shrink-0 w-[56px] sm:w-[66px] h-[30px] sm:h-[33px] pt-1 pb-1 bg-[#E5E3DC] rounded-[4px]">
                  <Image
                    src="/images/paymentIcons/ApplePay.svg"
                    alt="apple-pay"
                    width={26}
                    height={25}
                    className="flex-shrink-0"
                  />
                </div>
                <div className="flex items-center justify-center flex-shrink-0 w-[56px] sm:w-[66px] h-[30px] sm:h-[33px] pt-1 pb-1 bg-[#E5E3DC] rounded-[4px]">
                  <Image
                    src="/images/paymentIcons/MasterCard.svg"
                    alt="mastercard"
                    width={26}
                    height={25}
                    className="flex-shrink-0"
                  />
                </div>
                <div className="flex items-center justify-center flex-shrink-0 w-[56px] sm:w-[66px] h-[30px] sm:h-[33px] pt-1 pb-1 bg-[#E5E3DC] rounded-[4px]">
                  <Image
                    src="/images/paymentIcons/Visa.svg"
                    alt="visa"
                    width={26}
                    height={25}
                    className="flex-shrink-0"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Optional close button */}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-8 text-[#7F6B44] text-[24px] md:text-[28px] hover:text-[#CA9E4A] transition-colors z-10"
          >
            ✕
          </button>
        )}
      </motion.div>
    </div>
  );
};

export default PaymentModal;
