import { expect, test } from "vitest";
import { expiredConfirmation, expiredNotice } from "./expiredText";

test.each([
  [1, false, "Há 1 pedido com o prazo de conservação terminado."],
  [2, false, "Há 2 pedidos com o prazo de conservação terminado."],
  [500, true, "Há 500 ou mais pedidos com o prazo de conservação terminado."],
])("aviso com %i pedidos (limite atingido: %s)", (count, capped, text) => {
  expect(expiredNotice(count, capped)).toBe(text);
});

test.each([
  [1, "Apagar 1 pedido com o prazo de conservação terminado? Esta ação não pode ser desfeita."],
  [3, "Apagar 3 pedidos com o prazo de conservação terminado? Esta ação não pode ser desfeita."],
])("confirmação para apagar %i", (count, text) => {
  expect(expiredConfirmation(count)).toBe(text);
});
