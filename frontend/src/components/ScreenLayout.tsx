"use client";
import React from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import images from "@/constants/images";
import Logo from "./Logo";
import SignInMenuItem from "./SignInMenuItem";
import { useModal } from "@/lib/ModalContext";

// Dynamically import SparklesCore with no SSR to prevent hydration issues
const SparklesCore = dynamic(
  () => import("./ui/sparkles").then((mod) => ({ default: mod.SparklesCore })),
  {
    ssr: false,
  }
);

// Dynamically import AuthModal
const AuthModal = dynamic(() => import("./AuthModal"), { ssr: false });

// Dynamically import StripePaymentModal
const StripePaymentModal = dynamic(() => import("./StripePaymentModal"), { ssr: false });

interface ScreenLayoutProps {
  children: React.ReactNode;
  showLogo?: boolean;
  showHeader?: boolean;
  headerText?: string;
  className?: string;
}

const ScreenLayout: React.FC<ScreenLayoutProps> = ({
  children,
  showLogo = true,
  showHeader = true,
  headerText = "Ask the Universe a Question",
  className = "",
}) => {
  const { isPaymentModalOpen, isAuthModalOpen, isStripeModalOpen } = useModal();

  return (
    <div className={`min-h-[100dvh] relative flex flex-col overflow-x-hidden ${className}`}>
      {/* Background Image */}
      <div className="fixed inset-0 z-0">
        <div className="hidden md:block absolute inset-0 bg-black">
          <SparklesCore
            id="tsparticlesfullpage"
            background="transparent"
            minSize={0.7}
            maxSize={3.2}
            particleDensity={45}
            className="w-full h-full"
            particleColor="#3e3d3d"
          />
        </div>
        <Image
          src={images.mobileHero}
          alt="Mobile Background"
          fill
          className="md:hidden object-cover"
          priority
        />
      </div>

      {/* Logo */}
      {showLogo && (
        <div
          className={isPaymentModalOpen || isAuthModalOpen || isStripeModalOpen ? "filter blur-sm" : ""}
        >
          <Logo className="fixed top-4 md:top-8 left-12 -translate-x-1/2 md:left-12 md:translate-x-0 z-20" />
        </div>
      )}

      <div className="fixed top-4 right-4 z-50 mt-0 text-center">
        <SignInMenuItem />
      </div>

      {/* Content */}
      <div className="absolute z-10  inset-0 w-full h-full ">{children}</div>

      {/* Auth Modal */}
      <AuthModal />

      {/* Stripe Payment Modal */}
      <StripePaymentModal />
    </div>
  );
};

export default ScreenLayout;
