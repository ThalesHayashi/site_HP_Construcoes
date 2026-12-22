import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { observeSession, type User } from "../../lib/auth";
import { quoteKeys } from "./useQuotes";

// undefined: a sessão ainda está a ser determinada.
export function useSession(): User | null | undefined {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>();
  const uid = useRef<string | null>(null);

  useEffect(
    () =>
      observeSession((next) => {
        // Outra sessão: nada do que foi lido com a anterior fica em memória.
        // O mesmo uid é notificado outra vez quando o token é renovado.
        const nextUid = next?.uid ?? null;
        if (nextUid !== uid.current) queryClient.removeQueries({ queryKey: quoteKeys.all });
        uid.current = nextUid;
        setUser(next);
      }),
    [queryClient],
  );

  return user;
}
