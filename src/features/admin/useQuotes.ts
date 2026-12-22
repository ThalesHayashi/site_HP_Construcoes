import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteExpiredQuotes, deleteQuote, listQuotes, updateQuoteStatus } from "../../lib/quotes";
import type { Quote } from "../../schemas/quote";

export const quoteKeys = {
  all: ["quotes"] as const,
  list: (uid: string) => [...quoteKeys.all, "list", uid] as const,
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

type Options = {
  uid: string;
  enabled: boolean;
  onError: (message: string) => void;
};

export function useQuotes({ uid, enabled, onError }: Options) {
  const queryClient = useQueryClient();
  const queryKey = quoteKeys.list(uid);

  const list = useQuery({
    queryKey,
    enabled,
    queryFn: async () => {
      const cache = queryClient.getQueryCache();
      const started = cache.find({ queryKey });
      try {
        await deleteExpiredQuotes();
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
    removeQuote: (quote: Quote) => {
      if (!window.confirm(`Apagar o pedido de ${quote.name}? Esta ação não pode ser desfeita.`)) return;
      removal.mutate(quote.id);
    },
  };
}
