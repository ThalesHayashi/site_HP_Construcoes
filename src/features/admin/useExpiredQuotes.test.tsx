import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, test, vi } from "vitest";
import { findExpiredQuoteIds, listQuotes, type QuotePage } from "../../lib/quotes";
import type { Quote } from "../../schemas/quote";
import { useExpiredQuotes } from "./useExpiredQuotes";
import { createAdminQueryClient, useQuotes } from "./useQuotes";

vi.mock("../../lib/quotes", () => ({
  listQuotes: vi.fn(),
  findExpiredQuoteIds: vi.fn(),
  deleteQuotes: vi.fn(),
  deleteQuote: vi.fn(),
  updateQuoteStatus: vi.fn(),
}));

const quote = (id: string) => ({ id, name: id, status: "new" }) as Quote;
const cursor = {} as NonNullable<QuotePage["next"]>;

test("apagar expirados enquanto se carrega mais retoma o carregamento", async () => {
  const never = new Promise<QuotePage>(() => {});
  vi.mocked(findExpiredQuoteIds).mockResolvedValueOnce(["a"]).mockResolvedValue([]);
  vi.mocked(listQuotes)
    .mockResolvedValueOnce({ quotes: [quote("a"), quote("b")], next: cursor })
    .mockReturnValueOnce(never)
    .mockResolvedValueOnce({ quotes: [quote("b")], next: cursor })
    .mockResolvedValue({ quotes: [quote("c")], next: null });
  const client = createAdminQueryClient();
  const { result } = renderHook(
    () => {
      const list = useQuotes("uid", vi.fn());
      return { list, expired: useExpiredQuotes("uid", vi.fn(), list.discard) };
    },
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    },
  );
  await waitFor(() => expect(result.current.expired.ids).toEqual(["a"]));
  await waitFor(() => expect(result.current.list.quotes).toHaveLength(2));

  act(() => result.current.list.loadMore());
  await waitFor(() => expect(result.current.list.isLoadingMore).toBe(true));
  act(() => result.current.expired.deleteExpired(["a"]));

  await waitFor(() => expect(result.current.list.quotes.map((item) => item.id)).toEqual(["b", "c"]));
});
