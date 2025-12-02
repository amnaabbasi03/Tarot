"use client";
import React, { createContext, useContext, useState, ReactNode } from "react";

interface ModalContextType {
  isPaymentModalOpen: boolean;
  setIsPaymentModalOpen: (open: boolean) => void;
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

  return (
    <ModalContext.Provider value={{ isPaymentModalOpen, setIsPaymentModalOpen }}>
      {children}
    </ModalContext.Provider>
  );
};
