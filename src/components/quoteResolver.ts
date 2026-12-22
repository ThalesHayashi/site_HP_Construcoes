import type { Resolver } from "react-hook-form";
import * as z from "zod/mini";
import { quoteInputSchema, quoteLimits } from "../schemas/quote";
import { type QuoteFormValues, toQuoteInput } from "./quoteFormValues";

// Carregado à parte: é o que traz o Zod, que não pode ir no JS inicial.
type Field = Exclude<keyof QuoteFormValues, "clientType" | "privacyNoticeAccepted">;

const atMost = (subject: string, max: number) => `${subject} não pode ter mais de ${max} caracteres.`;

const messages: Record<Field, (value: string) => string> = {
  name: (value) => (value ? atMost("O nome", quoteLimits.name.max) : "Indique o seu nome."),
  phone: (value) => {
    if (!value) return "Indique um número de telefone.";
    const { min, max } = quoteLimits.phone;
    return value.length < min ? `O telefone deve ter pelo menos ${min} caracteres.` : atMost("O telefone", max);
  },
  company: (value) => (value ? atMost("O nome da empresa", quoteLimits.company.max) : "Indique o nome da empresa."),
  email: (value) => {
    if (!value) return "Indique o seu e-mail.";
    const { max } = quoteLimits.email;
    return value.length > max ? atMost("O e-mail", max) : "Indique um e-mail válido, como nome@exemplo.pt.";
  },
  location: (value) =>
    value ? atMost("A localidade", quoteLimits.location.max) : "Indique a localidade ou o concelho.",
  service: () => "Escolha o serviço principal.",
  area: () => atMost("O tamanho aproximado", quoteLimits.plotSize.max),
  details: () => `Os detalhes não podem ter mais de ${quoteLimits.details.max} caracteres.`,
};

// Campos do schema cujo nome no formulário é outro.
const formNames: Record<string, Field> = { serviceCode: "service", plotSize: "area" };

export const quoteResolver: Resolver<QuoteFormValues> = async (values) => {
  const input = toQuoteInput(values);
  const parsed = quoteInputSchema.safeParse(input);
  const invalid = new Set<Field>(
    parsed.error?.issues.map(({ path }) => formNames[String(path[0])] ?? (String(path[0]) as Field)),
  );
  // O schema espelha as regras, que aceitam "a@b.pt," ou "<a@b.pt>". Aqui recusa-se o que o navegador recusava,
  // incluindo domínios com acentos.
  if (input.email && !z.regexes.html5Email.test(input.email)) invalid.add("email");
  // O Zod pode não correr o refine do objeto quando há outros erros.
  if (input.clientType === "empresa" && !input.company) invalid.add("company");

  const byName = { ...input, service: input.serviceCode, area: input.plotSize };
  const errors: Record<string, { type: string; message: string }> = {};
  for (const field of invalid) errors[field] = { type: "validate", message: messages[field](byName[field]) };
  // Não faz parte do pedido gravado, por isso não está no schema.
  if (!values.privacyNoticeAccepted) {
    errors.privacyNoticeAccepted = {
      type: "required",
      message: "Aceite a política de privacidade para enviar o pedido.",
    };
  }

  return Object.keys(errors).length > 0 ? { values: {}, errors } : { values, errors: {} };
};
