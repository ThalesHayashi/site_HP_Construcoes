import { getDocsFromServer } from "firebase/firestore";
import { expect, test, vi } from "vitest";
import { findExpiredQuoteIds, listQuotes } from "./quotes";

vi.mock("./firebase", () => ({ db: {} }));
vi.mock("firebase/firestore", async (importOriginal) => ({
  ...(await importOriginal<typeof import("firebase/firestore")>()),
  collection: vi.fn(),
  query: vi.fn(),
  orderBy: vi.fn(),
  where: vi.fn(),
  limit: vi.fn(),
  // Sem rede, getDocs resolveria com a cache vazia: só a leitura do servidor rejeita.
  getDocs: vi.fn(async () => ({ docs: [] })),
  getDocsFromServer: vi.fn(),
}));

test.each([
  ["a lista", () => listQuotes()],
  ["a contagem de expirados", () => findExpiredQuoteIds()],
])("sem servidor, %s falha em vez de vir vazia", async (_, read) => {
  vi.mocked(getDocsFromServer).mockRejectedValueOnce(new Error("unavailable"));
  await expect(read()).rejects.toThrow("unavailable");
});
