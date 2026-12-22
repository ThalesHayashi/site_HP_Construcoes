import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteQuotes, findExpiredQuoteIds } from "../../lib/quotes";
import { quoteKeys } from "./useQuotes";

export function useExpiredQuotes(
  uid: string,
  onError: (message: string) => void,
  onDeleted: (ids: string[]) => Promise<void>,
) {
  const queryClient = useQueryClient();
  const expiredKey = quoteKeys.expired(uid);

  const expired = useQuery({
    queryKey: expiredKey,
    queryFn: async () => {
      try {
        return await findExpiredQuoteIds();
      } catch (error) {
        console.error("Could not count expired quote requests", error);
        throw error;
      }
    },
  });

  const removal = useMutation({
    mutationFn: deleteQuotes,
    onSuccess: async (_result, ids) => {
      // Uma contagem a meio traria o aviso de volta.
      await queryClient.cancelQueries({ queryKey: expiredKey });
      queryClient.setQueryData<string[]>(expiredKey, []);
      // Sem esperar pelas releituras: o ecrã e o foco não ficam presos a elas.
      void onDeleted(ids);
      void queryClient.invalidateQueries({ queryKey: expiredKey });
    },
    onError: (error) => {
      console.error("Could not delete expired quote requests", error);
      onError("Não foi possível apagar os pedidos expirados.");
    },
  });

  return {
    ids: expired.data ?? [],
    countFailed: expired.isError && !expired.data,
    deleting: removal.isPending,
    deleteExpired: (ids: string[]) => {
      onError("");
      removal.mutate(ids);
    },
  };
}
