import { apiClient } from "./api";

export interface UserQuotaResponse {
  id?: number;
  userName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  enable?: boolean;
  deleted?: boolean;
  phone?: string;
  status?: string;
  roles?: any[];
  createdAt?: string;
  updatedAt?: string;
  apiLimit?: number;
  firebaseUid?: string;
  stripeCustomerId?: string;
  message?: string;
}

export async function fetchUserQuota(
  setGlobalQuota?: (quota: number) => void
): Promise<UserQuotaResponse> {
  try {
    const response = await apiClient.get("/api/user/me");
    const data = response?.data;

    if (setGlobalQuota) {
      const apiLimit = data?.apiLimit;
      if (apiLimit !== undefined) {
        // If apiLimit is null, treat it as 0 (no quota)
        const quotaValue = apiLimit ?? 0;
        setGlobalQuota(quotaValue);
      } else {
        console.log("[USER_HANDLERS] apiLimit is undefined, not updating quota");
      }
    } else {
      console.log("[USER_HANDLERS] setGlobalQuota not provided");
    }

    return data;
  } catch (error) {
    console.error("[USER_HANDLERS] fetchUserQuota error:", error);
    throw error;
  }
}
