import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocsFromServer,
  limit,
  orderBy,
  type QueryDocumentSnapshot,
  query,
  serverTimestamp,
  startAfter,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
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

export const PAGE_SIZE = 100;

export type QuoteCursor = QueryDocumentSnapshot;
export type QuotePage = { quotes: Quote[]; next: QuoteCursor | null };

// getDocsFromServer: sem rede, getDocs resolveria com a cache vazia e a lista pareceria completa.
// Pede um a mais do que mostra, para saber se há página seguinte. O cursor é o snapshot do último mostrado.
export async function listQuotes(after: QuoteCursor | null = null): Promise<QuotePage> {
  const cursor = after ? [startAfter(after)] : [];
  const snapshot = await getDocsFromServer(
    query(quotes(), orderBy("createdAt", "desc"), ...cursor, limit(PAGE_SIZE + 1)),
  );
  const shown = snapshot.docs.slice(0, PAGE_SIZE);
  return {
    quotes: shown.map((item) => quoteSchema.parse({ ...item.data(), id: item.id })),
    next: snapshot.docs.length > PAGE_SIZE ? (shown.at(-1) ?? null) : null,
  };
}

export async function updateQuoteStatus(id: string, status: string) {
  await updateDoc(quoteRef(id), { status: quoteStatusSchema.parse(status), updatedAt: serverTimestamp() });
}

export async function deleteQuote(id: string) {
  await deleteDoc(quoteRef(id));
}

// Máximo de escritas num writeBatch.
export const EXPIRED_LIMIT = 500;

// A conta é feita pelo relógio deste computador: por isso nada é apagado sem confirmação.
export async function findExpiredQuoteIds(): Promise<string[]> {
  const expired = await getDocsFromServer(
    query(quotes(), where("expiresAt", "<=", Timestamp.now()), limit(EXPIRED_LIMIT)),
  );
  return expired.docs.map((item) => item.id);
}

// Tudo ou nada, e só os documentos indicados.
export async function deleteQuotes(ids: string[]) {
  const batch = writeBatch(db);
  for (const id of ids) batch.delete(quoteRef(id));
  await batch.commit();
}
