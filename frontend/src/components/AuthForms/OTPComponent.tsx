"use client";

import Image from "next/image";
import { useState } from "react";
import OtpInput from "react-otp-input";
import { toast } from "react-toastify";
import { verifyOtp } from "@/lib/authHandlers";
import { createSession } from "@/lib/authSession";
import { fetchUserQuota } from "@/lib/userHandlers";
import { useQuota } from "@/lib/QuotaContext";
import { useIsAuthenticated } from "@/lib/AuthContext";
import { useModal } from "@/lib/ModalContext";

const OTPComponent = ({
  onViewModeChange,
  email,
  otpToken,
  onResendOtp,
}: {
  onViewModeChange: (mode: "login" | "signup" | "otp") => void;
  email: string;
  otpToken: string;
  onResendOtp: () => Promise<void>;
}) => {
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { setGlobalQuota } = useQuota();
  const { login: authLogin } = useIsAuthenticated();
  const { setIsStripeModalOpen, setIsAuthModalOpen } = useModal();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }
    setIsLoading(true);
    try {
      const response = await verifyOtp(otpToken, { email, otp });
      // console.log("otp response", response);
      if (response?.token) {
        const token = response.token;
        const user = response.user;

        // Create session with token and user info
        await createSession({
          token: token,
          user: user,
        });

        authLogin();

        // Fetch user quota to validate token works
        let quotaResponse: any = null;
        try {
          quotaResponse = await fetchUserQuota(setGlobalQuota);
        } catch (quotaError) {
          console.log("Warning: Could not fetch quota:", quotaError);
        }

        toast.success("Login successful!");

        // Check apiLimit and navigate accordingly
        const finalQuota = quotaResponse?.apiLimit ?? 0;
        if (finalQuota < 1) {
          setIsStripeModalOpen(true);
          setIsAuthModalOpen(false);
        } else {
          setIsAuthModalOpen(false);
        }
      } else {
        throw new Error((response as any)?.message || "OTP verification failed");
      }
    } catch (error: any) {
      console.log("OTP Verification Error:", error);
      toast.error(error?.message || error?.detail || "An error occurred during OTP verification.");
    } finally {
      setIsLoading(false);
    }
  };
  const resendOTP = async () => {
    try {
      await onResendOtp();
    } catch (error) {
      toast.error("Failed to resend OTP. Please try again.");
    }
  };
  return (
    <div className="flex flex-col items-center lg:items-start text-center lg:text-left space-y-8 w-full relative">
      {/* Top Image */}
      <div className="absolute lg:static top-0 left-4">
        <Image
          src="/images/otp_left.svg"
          alt="otp"
          width={32}
          height={32}
          onClick={() => onViewModeChange("login")}
          style={{ cursor: "pointer" }}
        />
      </div>

      {/* Title and Subtitle */}
      <div>
        <h1 className="text-3xl sm:text-4xl mt-4 lg:text-5xl text-[#CA9E4A] font-light leading-[100%]  text-center lg:text-left">
          Verify OTP
        </h1>
        <p className="mt-6 text-sm font-medium text-[#E5E3DC] leading-[130%]">
          We've sent a code to <span className="font-semibold">{email}</span>
        </p>
      </div>

      {/* OTP Input */}
      <div className="w-full flex justify-center lg:justify-start">
        <OtpInput
          value={otp}
          onChange={setOtp}
          numInputs={6}
          renderSeparator={<span className="inline-block w-[6px] md:w-[12px]"></span>}
          renderInput={(props, index) => {
            const hasValue = otp[index] && otp[index] !== "";
            return (
              <div className="relative">
                <input
                  {...props}
                  className="w-10 h-14 md:w-12 border border-[#473C27] rounded text-center font-light text-[#CA9E4A] bg-transparent"
                  style={{
                    fontFamily: "Quicksand, sans-serif",
                    fontWeight: 300,
                    fontSize: "16px",
                    lineHeight: "100%",
                  }}
                  placeholder=""
                />
                {!hasValue && (
                  <span className="absolute bottom-3 left-1/2 transform -translate-x-1/2 text-[#D2C8E066] text-base">
                    -
                  </span>
                )}
              </div>
            );
          }}
          inputType="text"
          shouldAutoFocus
          containerStyle={{ display: "flex", gap: "0px" }}
        />
      </div>
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="px-6 py-3 h-[47px] bg-[#CA9E4A] hover:scale-[0.98] active:scale-[.97] text-[#2E2514] font-semibold text-sm md:text-lg rounded-[40px] transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-3"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Loading...
            </>
          ) : (
            "Verify & Continue"
          )}
        </button>
        <p
          onClick={resendOTP}
          className="text-sm font-medium text-[#7F6B44] leading-[120%] cursor-pointer hover:underline"
        >
          {" "}
          Resend OTP
        </p>
      </div>
    </div>
  );
};

export default OTPComponent;
