"use client";

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore, doc, setDoc, getDoc, updateDoc, increment } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize analytics only if supported (client-side only)
isSupported().then((supported) => {
  if (supported) {
    getAnalytics(app);
  }
});

const db = getFirestore(app);

export { db };

/**
 * Save or update user session in Firestore
 * @param uuid - The device UUID
 * @param quota - The quota value (default 0)
 */
export async function saveUserSession(uuid: string, quota: number = 0) {
  try {
    const docRef = doc(db, "users_sessions", uuid);
    await setDoc(
      docRef,
      {
        uuid: uuid,
        quota: quota,
      },
      { merge: true }
    );
    console.log("User session saved:", uuid);
  } catch (error) {
    console.error("Error saving user session:", error);
  }
}

/**
 * Get user session from Firestore
 * @param uuid - The device UUID
 * @returns The user session data or null if not found
 */
export async function getUserSession(uuid: string) {
  try {
    const docRef = doc(db, "users_sessions", uuid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      return null;
    }
  } catch (error) {
    console.error("Error getting user session:", error);
    return null;
  }
}

/**
 * Increment the quota for a user session
 * @param uuid - The device UUID
 */
export async function incrementQuota(uuid: string) {
  try {
    const docRef = doc(db, "users_sessions", uuid);
    await updateDoc(docRef, {
      quota: increment(1),
    });
    console.log("Quota incremented for:", uuid);
  } catch (error) {
    console.error("Error incrementing quota:", error);
  }
}
