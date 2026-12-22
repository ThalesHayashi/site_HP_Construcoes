import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { type Quote, type QuoteInput, quoteSchema, quoteStatusSchema } from "../schemas/quote";
import { db } from "./firebase";
import { privacyNoticeVersion } from "./quoteConstants";

const quotes = () => collection(db, "quoteRequests");
const quoteRef = (id: string) => doc(db, "quoteRequests", id);

export async function createQuote(quote: QuoteInput) {
  return addDoc(quotes(), {
    ...quote,
    privacyNoticeVersion,
    privacyNoticeAccepted: true,
    status: "new",
    createdAt: serverTimestamp(),
    expiresAt: Timestamp.fromDate(new Date(Date.now() + 730 * 24 * 60 * 60 * 1000)),
  });
}

export async function listQuotes(): Promise<Quote[]> {
  const snapshot = await getDocs(query(quotes(), orderBy("createdAt", "desc"), limit(100)));
  return snapshot.docs.map((item) => quoteSchema.parse({ ...item.data(), id: item.id }));
}

export async function updateQuoteStatus(id: string, status: string) {
  await updateDoc(quoteRef(id), { status: quoteStatusSchema.parse(status), updatedAt: serverTimestamp() });
}

export async function deleteQuote(id: string) {
  await deleteDoc(quoteRef(id));
}

export async function deleteExpiredQuotes() {
  const expired = await getDocs(query(quotes(), where("expiresAt", "<=", Timestamp.now()), limit(500)));
  await Promise.all(expired.docs.map((item) => deleteDoc(item.ref)));
}
