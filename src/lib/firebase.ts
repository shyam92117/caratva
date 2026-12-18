"use client";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseReady = Boolean(config.apiKey && config.projectId && config.appId);

/**
 * Saves a hold or request. Returns false in preview builds (no Firebase config),
 * so tests never write to the real database. Firebase loads only when a form is sent.
 */
export async function save(target: "holds" | "requests", data: Record<string, string | undefined>) {
  if (!firebaseReady) return false;
  const [{ getApps, initializeApp }, { addDoc, collection, getFirestore, serverTimestamp }] = await Promise.all([
    import("firebase/app"),
    import("firebase/firestore/lite"),
  ]);
  const app = getApps()[0] ?? initializeApp(config);
  const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined && v !== ""));
  await addDoc(collection(getFirestore(app), target), { ...clean, createdAt: serverTimestamp() });
  return true;
}
