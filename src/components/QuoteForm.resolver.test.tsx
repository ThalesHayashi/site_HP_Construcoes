import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { createQuote } from "../lib/quotes";
import QuoteForm from "./QuoteForm";

vi.mock("../lib/quotes", () => ({ createQuote: vi.fn() }));
vi.mock("./quoteResolver", () => {
  throw new Error("Failed to fetch dynamically imported module");
});

test("sem a validação não envia, avisa de cada vez e deixa o botão disponível", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const user = userEvent.setup();
  render(<QuoteForm />);
  const button = screen.getByRole("button", { name: /enviar pedido/i });

  await user.click(button);
  expect(await screen.findByRole("status")).toHaveTextContent("Não foi possível enviar o pedido.");
  expect(button).toBeEnabled();
  expect(createQuote).not.toHaveBeenCalled();

  // A segunda falha só é anunciada se a mensagem sair e voltar a entrar.
  const first = screen.getByRole("status");
  await user.click(button);
  expect(await screen.findByRole("status")).toHaveTextContent("Não foi possível enviar o pedido.");
  expect(first).not.toBeInTheDocument();
  expect(button).toBeEnabled();
});
