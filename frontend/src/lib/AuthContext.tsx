"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import Cookies from "js-cookie";
import { clearSession } from "./authSession";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const checkAuth = () => {
    const authenticated = !!Cookies.get("auth_session");
    setIsAuthenticated(authenticated);
  };

  useEffect(() => {
    // Initial check
    checkAuth();
    setIsLoading(false);

    // Re-check authentication every 1 second to catch cookie changes
    const interval = setInterval(checkAuth, 1000);
    return () => clearInterval(interval);
  }, []);

  const login = () => {
    checkAuth();
  };

  const logout = () => {
    clearSession();
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useIsAuthenticated = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useIsAuthenticated must be used within an AuthProvider");
  }
  return context;
};
