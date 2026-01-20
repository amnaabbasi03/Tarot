"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface QuotaContextType {
  quota: number | null;
  setGlobalQuota: (quota: number | null) => void;
}

const QuotaContext = createContext<QuotaContextType | undefined>(undefined);

export const QuotaProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [quota, setQuota] = useState<number | null>(null);

  const setGlobalQuota = (newQuota: number | null) => {
    console.log("[QUOTA_CONTEXT] setGlobalQuota called with:", newQuota, "| previous quota:", quota);
    setQuota(newQuota);
  };

  return <QuotaContext.Provider value={{ quota, setGlobalQuota }}>{children}</QuotaContext.Provider>;
};

export const useQuota = () => {
  const context = useContext(QuotaContext);
  if (!context) {
    throw new Error("useQuota must be used within a QuotaProvider");
  }
  return context;
};
