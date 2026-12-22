// "capped": a consulta chegou ao limite, por isso pode haver mais do que os contados.
export function expiredNotice(count: number, capped: boolean): string {
  if (count === 1 && !capped) return "Há 1 pedido com o prazo de conservação terminado.";
  return `Há ${count}${capped ? " ou mais" : ""} pedidos com o prazo de conservação terminado.`;
}

export function expiredConfirmation(count: number): string {
  const subject = count === 1 ? "1 pedido" : `${count} pedidos`;
  return `Apagar ${subject} com o prazo de conservação terminado? Esta ação não pode ser desfeita.`;
}
