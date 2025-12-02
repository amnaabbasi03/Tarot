// utils/uuid.ts

/**
 * Generate a random UUID v4
 */
export function generateUUID() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c == "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Simple hash function as fallback
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16);
}

/**
 * Generate a consistent device ID based on browser/hardware fingerprint.
 * Returns the same UUID for the same browser on the same device.
 * Different browsers will return different UUIDs.
 *
 * @returns Promise<string> - A consistent device ID
 */
export async function getDeviceId(): Promise<string> {
  if (typeof window === "undefined") {
    return "server-side";
  }

  try {
    // Collect browser/hardware characteristics
    const fingerprint = [
      navigator.userAgent,
      navigator.language,
      screen.width + "x" + screen.height,
      screen.colorDepth,
      new Date().getTimezoneOffset(),
      navigator.hardwareConcurrency || 0,
      navigator.platform,
    ].join("|");

    // Try crypto hash first
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(fingerprint);
      const hashBuffer = await crypto.subtle.digest("SHA-256", data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");

      // Convert first 32 chars to UUID format
      return `${hashHex.slice(0, 8)}-${hashHex.slice(8, 12)}-${hashHex.slice(12, 16)}-${hashHex.slice(
        16,
        20
      )}-${hashHex.slice(20, 32)}`;
    } catch (cryptoError) {
      // Fallback to simple hash if crypto fails
      console.warn("Crypto hash failed, using simple hash:", cryptoError);
      const hash = simpleHash(fingerprint);
      // Pad to make it look like UUID
      const padded = hash.padStart(32, "0");
      return `${padded.slice(0, 8)}-${padded.slice(8, 12)}-${padded.slice(12, 16)}-${padded.slice(
        16,
        20
      )}-${padded.slice(20, 32)}`;
    }
  } catch (error) {
    console.error("Failed to generate device ID:", error);
    return generateUUID();
  }
}
