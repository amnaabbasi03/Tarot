"use client";

import React, { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import LoginForm from "@/components/AuthForms/LoginForm";
import SignupForm from "@/components/AuthForms/SignupForm";
import { useModal } from "@/lib/ModalContext";
import OTPComponent from "./AuthForms/OTPComponent";
import { login } from "@/lib/authHandlers";
import { toast } from "react-toastify";

type ViewMode = "login" | "signup" | "otp";

const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, authMode } = useModal();
  const [viewMode, setViewMode] = useState<ViewMode>("login");
  const [email, setEmail] = useState<string>(""); // Persist email across views
  const [otpToken, setOtpToken] = useState<string>(""); // Token from login for OTP verification

  // Sync viewMode with authMode when modal opens
  useEffect(() => {
    if (isAuthModalOpen) {
      setViewMode(authMode);
    }
  }, [isAuthModalOpen, authMode]);

  const handleViewModeChange = useCallback((newMode: ViewMode) => {
    setViewMode(newMode);
  }, []);

  const handleClose = useCallback(() => {
    setIsAuthModalOpen(false);
    setViewMode("login");
    setEmail("");
    setOtpToken("");
  }, [setIsAuthModalOpen]);

  const handleResendOtp = useCallback(async () => {
    try {
      const response = await login({ email });
      toast.info(response?.message || "OTP Sent to your email!");
      if (response?.token) {
        setOtpToken(response.token);
      } else {
        throw new Error((response as any)?.message || "Login failed");
      }
    } catch (error: any) {
      console.log("Resend OTP Error:", error);
      // Handle error, maybe show toast
    }
  }, [email]);

  if (!isAuthModalOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#0a170b17] backdrop-blur-md px-4 py-4 sm:px-8 sm:py-8 lg:px-16 lg:py-12 z-50">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.3 }}
        className="relative w-full sm:w-[90%] md:w-[70%] lg:w-[1280px] lg:max-w-[1280px] mx-auto"
      >
        <div className="bg-[#17120A]  rounded-[32px] lg:rounded-[64px]   overflow-hidden border border-[#291E09]/30 shadow-2xl">
          <div className="p-6 sm:p-8 lg:p-6 xl:p-16 flex flex-col lg:flex-row gap-10 lg:gap-16 xl:gap-24 relative">
            <button
              onClick={handleClose}
              className="absolute top-5 right-8 text-[#7F6B44] text-[24px] md:text-[28px] hover:text-[#CA9E4A] transition-colors z-10"
            >
              ✕
            </button>
            {/* LEFT: Fortune/Tarot Card Section - Full width on mobile */}
            <div className="hidden  lg:flex w-full lg:w-1/2 xl:w-[35%] justify-center items-center lg:justify-end">
              <div className="relative w-full lg:max-w-[350px] flex flex-col justify-center items-center gap-6 rounded-[28px] overflow-hidden bg-[#0D0A06] p-8 text-center h-auto lg:h-[596px] lg:aspect-[1/1.4]">
                {/* Optional subtle overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#1A140B]/50 to-transparent pointer-events-none min-h-[600px]" />

                <h1 className="text-3xl md:text-[36px] leading-[57px] text-[#CA9E4A] font-light">
                  Your intuition meets AI wisdom!
                </h1>

                <p className="text-[#7F6B44] text-base sm:text-lg font-light leading-relaxed">
                  Advanced AI meets ancient tarot wisdom to deliver personalized, intuitive readings
                  anytime you seek guidance
                </p>
              </div>
            </div>

            {/* RIGHT: Auth Form */}
            <div className="w-full lg:w-1/2 xl:w-[65%] lg:max-w-[560px] flex flex-col justify-center items-center">
              {viewMode === "login" && (
                <LoginForm
                  onViewModeChange={handleViewModeChange}
                  email={email}
                  setEmail={setEmail}
                  setOtpToken={setOtpToken}
                />
              )}
              {viewMode === "signup" && (
                <SignupForm onViewModeChange={handleViewModeChange} email={email} setEmail={setEmail} />
              )}
              {viewMode === "otp" && (
                <OTPComponent
                  onViewModeChange={handleViewModeChange}
                  email={email}
                  otpToken={otpToken}
                  onResendOtp={handleResendOtp}
                />
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthModal;
