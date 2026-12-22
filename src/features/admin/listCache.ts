import type { InfiniteData, QueryClient, QueryKey } from "@tanstack/react-query";
import type { QuoteCursor, QuotePage } from "../../lib/quotes";
import type { Quote } from "../../schemas/quote";

type ListData = InfiniteData<QuotePage, QuoteCursor | null>;

// Altera os pedidos já carregados, página a página; os cursores ficam como estavam.
// Uma leitura em curso partiu dos dados antigos e repunha-os ao terminar: é cancelada.
// Devolve o que foi interrompido, para quem chamou a poder retomar.
export async function patchList(queryClient: QueryClient, queryKey: QueryKey, change: (quotes: Quote[]) => Quote[]) {
  const state = queryClient.getQueryState(queryKey);
  let interrupted: "more" | "all" | null = null;
  if (state?.fetchStatus === "fetching") interrupted = state.fetchMeta?.fetchMore ? "more" : "all";

  await queryClient.cancelQueries({ queryKey, exact: true });
  queryClient.setQueryData<ListData>(queryKey, (current) =>
    current ? { ...current, pages: current.pages.map((page) => ({ ...page, quotes: change(page.quotes) })) } : current,
  );
  return interrupted;
}
