"use client";

import { signup, login as loginUser, login } from "@/lib/authHandlers";
import React, { useState } from "react";
import { toast } from "react-toastify";
import TextInput from "@/components/TextInput";
import { createSession } from "@/lib/authSession";
import { fetchUserQuota } from "@/lib/userHandlers";
import { useQuota } from "@/lib/QuotaContext";
import { useIsAuthenticated } from "@/lib/AuthContext";
import { useModal } from "@/lib/ModalContext";

interface SignupFormProps {
  onViewModeChange: (mode: "login" | "signup" | "otp") => void;
  email: string;
  setEmail: (email: string) => void;
}

const SignupForm: React.FC<SignupFormProps> = ({ onViewModeChange, email, setEmail }) => {
  const [name, setName] = useState("");
  const [errors, setErrors] = useState({
    name: "",
    email: "",
    acceptTerms: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Signing up...");
  const { setGlobalQuota } = useQuota();
  const { login: authLogin } = useIsAuthenticated();
  const { setIsStripeModalOpen, setIsAuthModalOpen } = useModal();
  const [acceptTerms, setAcceptTerms] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };
  const splitName = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/);

    return {
      firstName: parts[0] || "",
      lastName: parts.length > 1 ? parts.slice(1).join(" ") : "",
    };
  };

  const validateForm = () => {
    const newErrors = {
      name: "",
      email: "",
      acceptTerms: "",
    };
    let isValid = true;

    if (!email) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!validateEmail(email)) {
      newErrors.email = "Please enter a valid email";
      isValid = false;
    }

    if (!name) {
      newErrors.name = "Name is required";
      isValid = false;
    } else if (name.length < 2) {
      newErrors.name = "Name must be at least 2 characters";
      isValid = false;
    }

    if (!acceptTerms) {
      newErrors.acceptTerms = "You must accept the terms and conditions";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === "email") {
      setEmail(value);
    } else if (name === "name") {
      setName(value);
    }
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      setIsLoading(true);
      setLoadingMessage("Creating...");
      try {
        const { firstName, lastName } = splitName(name);
        const payload = {
          firstName,
          lastName,
          email,
        };

        // First, signup the user
        const signupResponse = await signup(payload);

        toast.success(signupResponse.message || "Signup successful!");
        setEmail(signupResponse?.user?.email || email);
        onViewModeChange("login");
        setLoadingMessage("Logging...");
      } catch (error: any) {
        console.log("Error during signup/login:", error);
        toast.error(error?.message || error?.detail || "An error occurred during signup.");
      } finally {
        setIsLoading(false);
        setLoadingMessage("Signing...");
      }
    }
  };

  return (
    <div className="space-y-8 w-full flex flex-col items-center text-center lg:items-start lg:text-left">
      {/* Header */}
      <div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl text-[#CA9E4A] font-light leading-[100%] text-left md:text-center lg:text-left">
          Create your account
          <br className="" />
          <span className="block text-left lg:inline">to continue</span>
        </h1>

        <div className="mt-6 w-full max-w-md lg:max-w-full pl-0 lg:pl-4 text-left">
          <p className="text-sm text-[#E5E3DC] font-medium">
            <span className="text-[#CA9E4A] text-[16px] mr-2">✓</span>No spam
          </p>
          <p className="text-sm text-[#E5E3DC] font-medium">
            <span className="text-[#CA9E4A] text-[16px] mr-2">✓</span>One-time access
          </p>
          <p className="text-sm text-[#E5E3DC] font-medium">
            <span className="text-[#CA9E4A] text-[16px] mr-2">✓</span>Your data stays private
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-8 w-full max-h-[60vh] lg:max-h-[70vh] overflow-y-auto mx-auto px-4 lg:px-0">
          {/* Row 1: First Name + Last Name */}
          <div className="grid grid-cols-1 md:max-w-[375px] gap-5">
            <div>
              <TextInput
                id="name"
                name="name"
                title="Name"
                value={name}
                onChange={handleChange}
                placeholder="Your Name "
                inputClassName=""
              />
              {errors.name && <p className="mt-1 text-sm text-red-400">{errors.name}</p>}
            </div>
          </div>

          {/* Row 2: Username + Email */}
          <div className="grid grid-cols-1 md:max-w-[375px] gap-5">
            <div>
              <TextInput
                id="email"
                name="email"
                title="Email"
                type="email"
                value={email}
                onChange={handleChange}
                placeholder="Your Email Address "
                inputClassName=""
              />
              {errors.email && <p className="mt-1 text-sm text-red-400">{errors.email}</p>}
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="flex flex-col items-start ">
            <label htmlFor="acceptTerms" className="flex items-start gap-3 cursor-pointer select-none">
              <input
                id="acceptTerms"
                type="checkbox"
                checked={acceptTerms}
                onChange={() => {
                  setAcceptTerms((v) => !v);
                  setErrors((prev) => ({
                    ...prev,
                    acceptTerms: "",
                  }));
                }}
                className="sr-only"
              />

              <span
                aria-hidden
                className={`w-5 h-5 flex-shrink-0 rounded-[6px] border-[1px] ${
                  acceptTerms ? "border-[#6D7DCD]" : "border-[#6D7DCD]"
                }`}
              >
                <span
                  className={`w-full h-full flex items-center justify-center rounded-[6px] border-[1px] border-[#17120a] ${
                    acceptTerms ? "bg-[#CA9E4A]" : "bg-transparent"
                  }`}
                >
                  {acceptTerms && (
                    <svg width="10" height="8" viewBox="0 0 16 12" fill="none">
                      <path
                        d="M1 6L5 10L15 1"
                        stroke="#B0CAD9"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </span>
              </span>

              <div className="text-center">
                <p className="text-sm font-normal text-[#7F6B44]">
                  I hereby accept the{" "}
                  <span className="font-medium text-[#CA9E4A]">Terms &amp; Conditions</span> of
                  AskUniverse
                </p>
              </div>
            </label>
            {errors.acceptTerms && <p className="mt-1 text-sm text-red-400">{errors.acceptTerms}</p>}
          </div>
          {/* Submit Button */}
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
                {loadingMessage}
              </>
            ) : (
              "Continue"
            )}
          </button>
        </div>
      </form>

      <div className="text-center pt-6">
        <p className="text-[#E5E3DC] text-sm font-light">
          Already have an account?{" "}
          <button
            onClick={() => onViewModeChange("login")}
            className="font-semibold text-[#E5C68B] hover:text-[#CA9E4A] transition-colors underline-offset-2 hover:underline"
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
};

export default SignupForm;
