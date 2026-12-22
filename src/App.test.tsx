import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./App";

vi.mock("./pages/AdminDashboard", () => ({
  default: () => {
    throw new Error("falha simulada");
  },
}));

beforeEach(() => {
  window.history.pushState({}, "", "/admin");
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  window.history.pushState({}, "", "/");
  vi.restoreAllMocks();
});

test("mostra uma saída quando o painel lança um erro", async () => {
  render(<App />);

  expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível mostrar o painel");
  expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  expect(screen.getByRole("button", { name: "Recarregar página" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Voltar ao site" })).toHaveAttribute("href", "/");
});
