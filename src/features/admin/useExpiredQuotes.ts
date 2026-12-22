import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { deleteQuotes, findExpiredQuoteIds } from "../../lib/quotes";
import { patchList } from "./listCache";
import { quoteKeys } from "./useQuotes";

export function useExpiredQuotes(uid: string, onError: (message: string) => void) {
  const queryClient = useQueryClient();
  const expiredKey = quoteKeys.expired(uid);
  const listKey = quoteKeys.list(uid);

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
      // Uma leitura a meio traria de volta o que acabou de ser apagado.
      await queryClient.cancelQueries({ queryKey: expiredKey });
      await patchList(queryClient, listKey, (quotes) => quotes.filter((item) => !ids.includes(item.id)));
      queryClient.setQueryData<string[]>(expiredKey, []);
      await queryClient.invalidateQueries({ queryKey: quoteKeys.all });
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
    deleteExpired: (ids: string[], onDeleted: () => void) => {
      onError("");
      removal.mutate(ids, { onSuccess: onDeleted });
    },
  };
}
