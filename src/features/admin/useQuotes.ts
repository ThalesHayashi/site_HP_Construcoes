import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteQuote, listQuotes, updateQuoteStatus } from "../../lib/quotes";
import type { Quote } from "../../schemas/quote";

export const quoteKeys = {
  all: ["quotes"] as const,
  list: (uid: string) => [...quoteKeys.all, "list", uid] as const,
  expired: (uid: string) => [...quoteKeys.all, "expired", uid] as const,
};

// Sem repetições nem atualizações automáticas. "always": sem rede, o pedido segue na mesma para o Firestore,
// que o resolve à sua maneira, em vez de ficar em pausa na biblioteca.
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

  const list = useQuery({
    queryKey,
    queryFn: async () => {
      const cache = queryClient.getQueryCache();
      const started = cache.find({ queryKey });
      try {
        return await listQuotes();
      } catch (error) {
        console.error("Could not load quote requests", error);
        // Se a sessão entretanto mudou, esta consulta já saiu da cache e o erro não interessa a ninguém.
        if (cache.find({ queryKey }) === started) {
          onError("Não foi possível carregar os pedidos. Confirme se a conta tem acesso de administrador.");
        }
        throw error;
      }
    },
  });

  const statusChange = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => updateQuoteStatus(id, status),
    onSuccess: (_result, { id, status }) => {
      queryClient.setQueryData<Quote[]>(queryKey, (current) =>
        current?.map((item) => (item.id === id ? { ...item, status } : item)),
      );
    },
    onError: (error) => {
      console.error("Could not update quote request", error);
      onError("Não foi possível atualizar o estado do pedido.");
    },
  });

  const removal = useMutation({
    mutationFn: deleteQuote,
    onSuccess: (_result, id) => {
      queryClient.setQueryData<Quote[]>(queryKey, (current) => current?.filter((item) => item.id !== id));
      // O apagado podia estar entre os expirados.
      queryClient.invalidateQueries({ queryKey: quoteKeys.expired(uid) });
    },
    onError: (error) => {
      console.error("Could not delete quote request", error);
      onError("Não foi possível apagar o pedido.");
    },
  });

  return {
    quotes: list.data ?? [],
    isLoading: list.isPending,
    updateStatus: (quote: Quote, status: string) => statusChange.mutate({ id: quote.id, status }),
    removeQuote: (quote: Quote) => removal.mutate(quote.id),
  };
}
