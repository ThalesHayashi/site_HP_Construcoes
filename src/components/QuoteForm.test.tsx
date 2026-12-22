import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { createQuote } from "../lib/quotes";
import QuoteForm from "./QuoteForm";

vi.mock("../lib/quotes", () => ({ createQuote: vi.fn() }));

beforeEach(() => {
  vi.mocked(createQuote).mockReset();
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
  expect(createQuote).toHaveBeenCalledExactlyOnceWith({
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
  vi.mocked(createQuote).mockRejectedValue(new Error("offline"));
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

test("mostra os erros por campo, foca o primeiro e apaga-os quando corrigidos", async () => {
  const user = userEvent.setup();
  render(<QuoteForm />);

  await user.click(screen.getByRole("button", { name: /enviar pedido/i }));

  const name = screen.getByRole("textbox", { name: /nome completo/i });
  await waitFor(() => expect(name).toHaveFocus());
  expect(name).toHaveAccessibleDescription("Indique o seu nome.");
  expect(name).toBeInvalid();
  expect(createQuote).not.toHaveBeenCalled();

  await user.type(name, "Ana");

  await waitFor(() => expect(name).not.toHaveAttribute("aria-invalid"));
  expect(screen.queryByText("Indique o seu nome.")).not.toBeInTheDocument();
});

test("o foco segue a ordem do ecrã mesmo no campo da empresa", async () => {
  const user = userEvent.setup();
  render(<QuoteForm />);
  await user.click(screen.getByRole("radio", { name: "Empresa" }));
  await user.type(screen.getByLabelText(/nome completo/i), "Ana");
  await user.type(screen.getByLabelText(/telefone/i), "912345678");

  await user.click(screen.getByRole("button", { name: /enviar pedido/i }));

  await waitFor(() => expect(screen.getByLabelText(/nome da empresa/i)).toHaveFocus());
});

test("depois de enviar, o botão volta a ficar disponível", async () => {
  render(<QuoteForm />);
  const user = await fillRequiredFields();

  await user.click(screen.getByRole("button", { name: /enviar pedido/i }));

  await screen.findByText(/pedido enviado/i);
  expect(screen.getByRole("button", { name: "Enviar pedido" })).toBeEnabled();
});

test("o nome de empresa preenchido não segue num pedido de particular", async () => {
  render(<QuoteForm />);
  const user = await fillRequiredFields();
  await user.click(screen.getByRole("radio", { name: "Empresa" }));
  await user.type(screen.getByLabelText(/nome da empresa/i), "Obras Lda");
  await user.click(screen.getByRole("radio", { name: "Particular" }));

  await user.click(screen.getByRole("button", { name: /enviar pedido/i }));

  await screen.findByText(/pedido enviado/i);
  expect(createQuote).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ clientType: "particular", company: "" }),
  );
});

test("a região que anuncia o resultado existe antes da mensagem", async () => {
  const { container } = render(<QuoteForm />);
  const region = container.querySelector('[aria-live="polite"]');
  expect(region).toBeEmptyDOMElement();

  const user = await fillRequiredFields();
  await user.click(screen.getByRole("button", { name: /enviar pedido/i }));

  expect(await screen.findByRole("status")).toBe(region?.firstElementChild);
});
