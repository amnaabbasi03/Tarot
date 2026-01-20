"use client";

import Cookies from "js-cookie";

export interface AuthResponse {
  token?: string;
  user?: {
    id?: number;
    userName?: string;
    email?: string;
    permissions?: string[];
  };
  expiresIn?: number;
  error?: string;
}

export async function createSession(data: AuthResponse) {
  const token = data.token || "";

  Cookies.set("auth_session", token, { path: "/" });

  // Save a lightweight username cookie for UI (display only)
  const username = typeof data.user?.userName === "string" ? data.user?.userName : "";
  if (username) {
    Cookies.set("username", username, { path: "/", expires: 7 });
  }
}

export function clearSession() {
  Cookies.remove("auth_session");
  Cookies.remove("refresh_session");
  // Clear username cookie on logout
  Cookies.remove("username");
}
