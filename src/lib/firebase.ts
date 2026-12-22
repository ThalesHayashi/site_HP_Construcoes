import { initializeApp } from "firebase/app";
import { getAuth, sendEmailVerification } from "firebase/auth";
import { addDoc, collection, getFirestore, serverTimestamp, Timestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const adminEmail = import.meta.env.VITE_ADMIN_EMAIL?.trim().toLowerCase();

export interface QuoteInput {
  clientType: "particular" | "empresa";
  name: string;
  company: string;
  phone: string;
  email: string;
  location: string;
  serviceCode: string;
  plotSize: string;
  details: string;
}

export async function submitQuote(quote: QuoteInput) {
  return addDoc(collection(db, "quoteRequests"), {
    ...quote,
    privacyNoticeVersion: "2026-12-21",
    privacyNoticeAccepted: true,
    status: "new",
    createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromDate(new Date(Date.now() + 730 * 24 * 60 * 60 * 1000)),
  });
}

export { sendEmailVerification };
