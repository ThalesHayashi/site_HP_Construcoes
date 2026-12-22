import { expect, test } from "vitest";
import { quoteLimits } from "../schemas/quote";
import { emptyQuoteForm, type QuoteFormValues } from "./quoteFormValues";
import { quoteResolver } from "./quoteResolver";

const valid: QuoteFormValues = {
  ...emptyQuoteForm,
  name: "Ana",
  phone: "912345678",
  email: " ana@example.com ",
  location: "Braga",
  service: "demolicao",
  privacyNoticeAccepted: true,
};

async function messagesFor(changes: Partial<QuoteFormValues>) {
  const { errors } = await quoteResolver({ ...valid, ...changes }, undefined, {
    fields: {},
    shouldUseNativeValidation: false,
  });
  return Object.fromEntries(Object.entries(errors).map(([field, error]) => [field, error?.message]));
}

test("um pedido válido não tem erros", async () => {
  expect(await messagesFor({})).toEqual({});
});

test("um formulário vazio de empresa indica cada campo obrigatório em falta", async () => {
  expect(await messagesFor({ ...emptyQuoteForm, clientType: "empresa" })).toEqual({
    name: "Indique o seu nome.",
    phone: "Indique um número de telefone.",
    company: "Indique o nome da empresa.",
    email: "Indique o seu e-mail.",
    location: "Indique a localidade ou o concelho.",
    service: "Escolha o serviço principal.",
    privacyNoticeAccepted: "Aceite a política de privacidade para enviar o pedido.",
  });
});

test.each<[keyof typeof quoteLimits, keyof QuoteFormValues]>([
  ["name", "name"],
  ["company", "company"],
  ["phone", "phone"],
  ["email", "email"],
  ["location", "location"],
  ["plotSize", "area"],
  ["details", "details"],
])("%s longo demais diz o limite do schema", async (limit, field) => {
  const { max } = quoteLimits[limit];
  const messages = await messagesFor({ clientType: "empresa", company: "Obras", [field]: "a".repeat(max + 1) });
  expect(messages[field]).toContain(`mais de ${max} caracteres`);
});

test.each<[Partial<QuoteFormValues>, string]>([
  [{ phone: "12345" }, "O telefone deve ter pelo menos 7 caracteres."],
  [{ email: "ana@exemplo" }, "Indique um e-mail válido, como nome@exemplo.pt."],
  [{ name: "   " }, "Indique o seu nome."],
])("explica o problema de %o", async (changes, message) => {
  expect(Object.values(await messagesFor(changes))).toEqual([message]);
});

test.each(["ana@gmail.com,", "ana@gmail.com.", "ana@exemplo..pt", "<ana@exemplo.pt>", "ana@josé.pt"])(
  "recusa o e-mail %s, que as regras aceitariam",
  async (email) => {
    expect(await messagesFor({ email })).toEqual({ email: "Indique um e-mail válido, como nome@exemplo.pt." });
  },
);
