import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { submitQuote } from "../lib/firebase.js";
import QuoteForm from "./QuoteForm.jsx";

vi.mock("../lib/firebase.js", () => ({ submitQuote: vi.fn() }));

beforeEach(() => {
  vi.mocked(submitQuote).mockReset();
});

async function fillRequiredFields() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/nome completo/i), "  Ana Silva ");
  await user.type(screen.getByLabelText(/telefone/i), "912345678");
  await user.type(screen.getByLabelText(/e-mail/i), "ana@example.com");
  await user.type(screen.getByLabelText(/localidade/i), "Braga");
  await user.selectOptions(screen.getByLabelText(/serviço principal/i), "Demolição");
  await user.click(screen.getByRole("checkbox", { name: /política de privacidade/i }));
  return user;
}

test("envia o pedido e confirma ao utilizador", async () => {
  render(<QuoteForm />);
  const user = await fillRequiredFields();

  await user.click(screen.getByRole("button", { name: /enviar pedido/i }));

  expect(await screen.findByText(/pedido enviado/i)).toBeInTheDocument();
  expect(submitQuote).toHaveBeenCalledExactlyOnceWith({
    clientType: "particular",
    name: "Ana Silva",
    company: "",
    phone: "912345678",
    email: "ana@example.com",
    location: "Braga",
    serviceCode: "demolicao",
    plotSize: "",
    details: "",
  });
});

test("avisa quando o envio falha e mantém os dados preenchidos", async () => {
  vi.spyOn(console, "error").mockImplementationOnce(() => {});
  vi.mocked(submitQuote).mockRejectedValue(new Error("offline"));
  render(<QuoteForm />);
  const user = await fillRequiredFields();

  await user.click(screen.getByRole("button", { name: /enviar pedido/i }));

  expect(await screen.findByText(/não foi possível enviar/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/localidade/i)).toHaveValue("Braga");
});

test("pede o nome da empresa só a clientes empresariais", async () => {
  const user = userEvent.setup();
  render(<QuoteForm />);
  expect(screen.queryByLabelText(/nome da empresa/i)).not.toBeInTheDocument();

  await user.click(screen.getByRole("radio", { name: "Empresa" }));

  expect(screen.getByLabelText(/nome da empresa/i)).toBeRequired();
});
