import { apiClient } from "./api";

export interface CreateSetupIntentResponse {
  clientSecret?: string;
  setupIntentId?: string;
  success?: boolean;
  message?: string;
}

export async function createSetupIntent(): Promise<CreateSetupIntentResponse> {
  // Token is automatically attached by apiClient interceptor for non-login routes
  const response = await apiClient.post("/api/stripe/create-setup-intent", {});

  return response.data;
}

export default createSetupIntent;

export async function getSavedCards(customerId?: string) {
  // Token is automatically attached by apiClient interceptor for non-login routes
  const response = await apiClient.get(
    `/api/stripe/saved-cards${customerId ? `?customerId=${customerId}` : ""}`
  );

  return response;
}

export async function chargePaymentMethod(paymentMethodId: string, amount: number = 1) {
  // Token is automatically attached by apiClient interceptor for non-login routes
  const response = await apiClient.post("/api/stripe/charge", { paymentMethodId, amount });

  return response;
}
