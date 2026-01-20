"use client";
import React, { createContext, useContext, useState, ReactNode } from "react";

interface ModalContextType {
  isPaymentModalOpen: boolean;
  setIsPaymentModalOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authMode: "login" | "signup";
  setAuthMode: (mode: "login" | "signup") => void;
  openAuthModal: (mode: "login" | "signup") => void;
  isStripeModalOpen: boolean;
  setIsStripeModalOpen: (open: boolean) => void;
}
// Create ModalContext to blur the logo in ScreenLayout whenever the payment modal is open
const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const useModal = () => {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error("useModal must be used within a ModalProvider");
  }
  return context;
};

interface ModalProviderProps {
  children: ReactNode;
}

export const ModalProvider: React.FC<ModalProviderProps> = ({ children }) => {
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [isStripeModalOpen, setIsStripeModalOpen] = useState(false);

  const openAuthModal = (mode: "login" | "signup") => {
    setAuthMode(mode);
    setIsAuthModalOpen(true);
  };

  return (
    <ModalContext.Provider
      value={{
        isPaymentModalOpen,
        setIsPaymentModalOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authMode,
        setAuthMode,
        openAuthModal,
        isStripeModalOpen,
        setIsStripeModalOpen,
      }}
    >
      {children}
    </ModalContext.Provider>
  );
};
