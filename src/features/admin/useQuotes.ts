import { QueryClient, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteQuote, listQuotes, type QuoteCursor, type QuotePage, updateQuoteStatus } from "../../lib/quotes";
import type { Quote } from "../../schemas/quote";
import { patchList } from "./listCache";

export const quoteKeys = {
  all: ["quotes"] as const,
  list: (uid: string) => [...quoteKeys.all, "list", uid] as const,
  expired: (uid: string) => [...quoteKeys.all, "expired", uid] as const,
};

// Sem repetições nem atualizações automáticas. "always": sem rede, o pedido segue na mesma para o Firestore, em vez de
// ficar em pausa na biblioteca. As leituras vão ao servidor e falham; as escritas esperam pela rede.
export const createAdminQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: Number.POSITIVE_INFINITY,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        networkMode: "always",
      },
      mutations: { networkMode: "always" },
    },
  });

// Só para quem já é administrador: montar este hook lê os pedidos.
export function useQuotes(uid: string, onError: (message: string) => void) {
  const queryClient = useQueryClient();
  const queryKey = quoteKeys.list(uid);

  const list = useInfiniteQuery({
    queryKey,
    initialPageParam: null as QuoteCursor | null,
    queryFn: async ({ pageParam }): Promise<QuotePage> => {
      const cache = queryClient.getQueryCache();
      const started = cache.find({ queryKey });
      try {
        return await listQuotes(pageParam);
      } catch (error) {
        console.error("Could not load quote requests", error);
        // Se a sessão entretanto mudou, esta consulta já saiu da cache e o erro não interessa a ninguém.
        if (cache.find({ queryKey }) === started) {
          onError(
            pageParam
              ? "Não foi possível carregar mais pedidos."
              : "Não foi possível carregar os pedidos. Confirme se a conta tem acesso de administrador.",
          );
        }
        throw error;
      }
    },
    getNextPageParam: (lastPage) => lastPage.next ?? undefined,
  });

  async function patch(change: (quotes: Quote[]) => Quote[]) {
    const interrupted = await patchList(queryClient, queryKey, change);
    if (interrupted === "more") list.fetchNextPage();
    if (interrupted === "all") list.refetch();
  }

  // Retira os apagados em bloco e relê a lista. Um "carregar mais" interrompido é retomado depois.
  async function discard(ids: string[]) {
    const interrupted = await patchList(queryClient, queryKey, (quotes) =>
      quotes.filter((item) => !ids.includes(item.id)),
    );
    await list.refetch();
    if (interrupted === "more") await list.fetchNextPage();
  }

  const statusChange = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => updateQuoteStatus(id, status),
    onSuccess: (_result, { id, status }) =>
      patch((quotes) => quotes.map((item) => (item.id === id ? { ...item, status } : item))),
    onError: (error) => {
      console.error("Could not update quote request", error);
      onError("Não foi possível atualizar o estado do pedido.");
    },
  });

  const removal = useMutation({
    mutationFn: deleteQuote,
    onSuccess: async (_result, id) => {
      await patch((quotes) => quotes.filter((item) => item.id !== id));
      // O apagado podia estar entre os expirados.
      queryClient.invalidateQueries({ queryKey: quoteKeys.expired(uid) });
    },
    onError: (error) => {
      console.error("Could not delete quote request", error);
      onError("Não foi possível apagar o pedido.");
    },
  });

  return {
    quotes: list.data?.pages.flatMap((page) => page.quotes) ?? [],
    isLoading: list.isPending,
    hasMore: list.hasNextPage,
    isLoadingMore: list.isFetchingNextPage,
    isFetching: list.isFetching,
    discard,
    loadMore: () => {
      if (list.isFetching) return;
      onError("");
      list.fetchNextPage();
    },
    updateStatus: (quote: Quote, status: string) => statusChange.mutate({ id: quote.id, status }),
    removeQuote: (quote: Quote) => removal.mutate(quote.id),
  };
}
