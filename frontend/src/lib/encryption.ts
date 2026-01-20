"use client";

/**
 * No encryption - just returns the data as-is
 * @param data - String to "encrypt"
 * @returns The same data without encryption
 */
export async function encrypt(data: string): Promise<string> {
  return data;
}

/**
 * No decryption - just returns the data as-is
 * @param data - String to "decrypt"
 * @returns The same data without decryption
 */
export async function decrypt(data: string): Promise<string | null> {
  return data || null;
}
