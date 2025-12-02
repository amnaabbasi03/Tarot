import { apiClient } from "./api";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  userName: string;
  firstName: string;
  lastName: string;
  phone: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: any;
}

export async function login(data: LoginRequest): Promise<any> {
  const response = await apiClient.post("/api/auth/login", data);
  return response.data;
}

export async function signup(data: SignupRequest): Promise<any> {
  const response = await apiClient.post("/api/auth/signup", data);
  return response.data;
}
