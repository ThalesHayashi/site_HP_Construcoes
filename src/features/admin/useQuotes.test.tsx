import { QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { expect, test, vi } from "vitest";
import { listQuotes, type QuotePage } from "../../lib/quotes";
import type { Quote } from "../../schemas/quote";
import { createAdminQueryClient, useQuotes } from "./useQuotes";

vi.mock("../../lib/quotes", () => ({ listQuotes: vi.fn(), deleteQuote: vi.fn(), updateQuoteStatus: vi.fn() }));

const quote = (id: string) => ({ id, name: id, status: "new" }) as Quote;
const cursor = {} as NonNullable<QuotePage["next"]>;

test("apagar enquanto se carrega mais não traz o pedido de volta nem perde a página seguinte", async () => {
  let finishSlowPage: (page: QuotePage) => void = () => {};
  const slowPage = new Promise<QuotePage>((resolve) => {
    finishSlowPage = resolve;
  });
  vi.mocked(listQuotes)
    .mockResolvedValueOnce({ quotes: [quote("a"), quote("b")], next: cursor })
    .mockReturnValueOnce(slowPage)
    .mockResolvedValue({ quotes: [quote("c")], next: null });
  const client = createAdminQueryClient();
  const { result } = renderHook(() => useQuotes("uid", vi.fn()), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
  await waitFor(() => expect(result.current.quotes).toHaveLength(2));

  act(() => result.current.loadMore());
  await waitFor(() => expect(result.current.isLoadingMore).toBe(true));
  act(() => result.current.removeQuote(quote("a")));

  await waitFor(() => expect(result.current.quotes.map((item) => item.id)).toEqual(["b", "c"]));
  await act(async () => finishSlowPage({ quotes: [quote("c")], next: null }));
  expect(result.current.quotes.map((item) => item.id)).toEqual(["b", "c"]);
  expect(result.current.hasMore).toBe(false);
});
