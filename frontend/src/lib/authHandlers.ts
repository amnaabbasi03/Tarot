import { apiClient } from "./api";

export interface LoginRequest {
  email: string;
}

export interface SignupRequest {
  firstName: string;
  lastName: string;
  email: string;
}

export interface LoginResponse {
  user: {
    id: number;
    userName: string;
    email: string;
  };
  token: string;
  message?: string;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface VerifyOtpResponse {
  user: any;
  token: string;
}

export async function login(data: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post("/api/auth/login", data);
  return response.data;
}

export async function verifyOtp(token: string, data: VerifyOtpRequest): Promise<VerifyOtpResponse> {
  const response = await apiClient.post("/api/auth/verify-otp", data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.data;
}
export async function signup(data: SignupRequest): Promise<any> {
  const response = await apiClient.post("/api/auth/signup", data);
  return response.data;
}
