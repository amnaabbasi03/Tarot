// DEPRECATED: minimal env helper kept for compatibility. Use process.env.* directly where possible.
export const ENV = {
  NEXT_PUBLIC_API_BASE_URL:
    process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001",
  COOKIE_ENCRYPTION_KEY: process.env.COOKIE_ENCRYPTION_KEY || "your-secret-key-here",
};
