import axios from "axios";
import Cookies from "js-cookie";
import { clearSession } from "./authSession";

export const apiClient = axios.create({
  baseURL: "/api/proxy",
  // baseURL:
  //   process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001",
  headers: {
    "Content-Type": "application/json",
    Authorization: "Basic dGVzdC1jbGllbnQ6MTIz",
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    try {
      const url = config?.url || "";
      const isLoginRoute =
        url === "/api/auth/login" || url.endsWith("/api/auth/login") || url.includes("/api/auth/login");

      // For non-login routes, attach the Bearer token
      if (!isLoginRoute && typeof window !== "undefined") {
        const token = Cookies.get("auth_session");
        if (token) {
          config.headers = config.headers || {};
          (config.headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
        }
      }
    } catch (err) {
      console.error("Failed to attach auth token", err);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    return response?.data;
  },
  (error) => {
    const apiErr = error?.response?.data;
    const status = error?.response?.status;
    const url = error?.config?.url || "";

    const isLoginRoute =
      url === "/api/auth/login" || url.endsWith("/api/auth/login") || url.includes("/api/auth/login");

    const isOtpRoute =
      url === "/api/auth/verify-otp" ||
      url.endsWith("/api/auth/verify-otp") ||
      url.includes("/api/auth/verify-otp");

    // For OTP verification, just return the error without clearing session or redirecting
    if ((status === 401 || status === 403) && isOtpRoute) {
      return Promise.reject(apiErr || { message: "Unauthorized", status });
    }

    // For other routes, clear session and redirect
    if (status === 401 || status === 403) {
      try {
        clearSession();
      } catch (e) {
        console.error("Error clearing session on unauthorized response", e);
      }
      if (typeof window !== "undefined" && !isLoginRoute) {
        window.location.href = "/";
      }
      return Promise.reject(apiErr || { message: "Unauthorized", status });
    }

    return Promise.reject(apiErr || error);
  }
);
