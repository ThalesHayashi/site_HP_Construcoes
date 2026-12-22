import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { observeSession, type User } from "../../lib/auth";
import { quoteKeys } from "./useQuotes";

export function useSession(): User | null {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);

  useEffect(
    () =>
      observeSession((next) => {
        // Outra sessão: nada do que foi lido com a anterior fica em memória.
        queryClient.removeQueries({ queryKey: quoteKeys.all });
        setUser(next);
      }),
    [queryClient],
  );

  return user;
}
