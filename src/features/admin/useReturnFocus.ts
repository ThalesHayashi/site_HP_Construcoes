import { useEffect, useRef } from "react";

// undefined: o ecrã ainda não mudou. null: não há para onde ir.
type Target = () => HTMLElement | null | undefined;

// Quando o elemento com o foco sai do ecrã, o foco cai no body: leva-o para um sítio útil, sem o roubar a ninguém.
export function useReturnFocus() {
  const pending = useRef<Target | null>(null);

  useEffect(() => {
    const target = pending.current?.();
    if (target === undefined) return;
    pending.current = null;
    if (!document.activeElement || document.activeElement === document.body) target?.focus();
  });

  return (target: Target) => {
    pending.current = target;
  };
}
