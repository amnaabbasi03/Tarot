"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { login } from "@/lib/authHandlers";
import { createSession } from "@/lib/authSession";
import { fetchUserQuota } from "@/lib/userHandlers";
import TextInput from "@/components/TextInput";
import { useQuota } from "@/lib/QuotaContext";
import { useIsAuthenticated } from "@/lib/AuthContext";
import { useModal } from "@/lib/ModalContext";

interface LoginFormProps {
  onViewModeChange: (mode: "login" | "signup" | "otp") => void;
  email: string;
  setEmail: (email: string) => void;
  setOtpToken: (token: string) => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onViewModeChange, email, setEmail, setOtpToken }) => {
  const [errors, setErrors] = useState({ email: "" });
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { setGlobalQuota } = useQuota();
  const { login: authLogin } = useIsAuthenticated();
  const { setIsStripeModalOpen, setIsAuthModalOpen } = useModal();

  const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validateForm = () => {
    const newErrors = {
      email: "",
    };
    let isValid = true;

    if (!email) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!validateEmail(email)) {
      newErrors.email = "Please enter a valid email";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setEmail(value);
    if (errors.email) {
      setErrors((prev) => ({ ...prev, email: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      setIsLoading(true);

      try {
        const response = await login({ email });
        // console.log("login response", response);
        toast.info("OTP Sent to your email!");
        if (response?.token) {
          setOtpToken(response.token);
          onViewModeChange("otp");
        } else {
          throw new Error((response as any)?.message || "Login failed");
        }
      } catch (error: any) {
        console.log("Login Error:", error);
        toast.error(error?.message || error?.detail || "An error occurred during login.");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="space-y-8 w-full">
      <div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl text-[#CA9E4A] font-light leading-[100%] text-left">
          Sign In
        </h1>
        <p className="mt-4 text-sm font-medium text-[#E5E3DC] leading-[100%]">
          We'll email you a one-time code to sign in
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <TextInput
            id="loginEmail"
            name="email"
            title="Email"
            type="email"
            value={email}
            onChange={handleChange}
            placeholder="Your Email Address"
          />
          {errors.email && <p className="mt-2 text-sm text-red-400">{errors.email}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="px-6 py-3 h-[47px] bg-[#CA9E4A] hover:scale-[0.98] active:scale-[.97] text-[#2E2514] font-semibold text-lg rounded-[40px] transition-all duration-200 disabled:opacity-60 flex items-center justify-center gap-3"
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
              Signing in...
            </>
          ) : (
            "Get OTP"
          )}
        </button>
      </form>

      <div className="text-center pt-6">
        <p className="text-[#E5E3DC] text-sm font-light">
          Don't have an account?{" "}
          <button
            onClick={() => (onViewModeChange("signup"), setEmail(""))}
            className="font-semibold text-[#E5C68B] hover:text-[#CA9E4A] transition-colors underline-offset-2 hover:underline"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;
