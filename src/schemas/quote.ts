import * as z from "zod/mini";
import { serviceOptions, statusLabels } from "../lib/quoteConstants";

// firestore.rules não importa Zod: os limites abaixo repetem os de validQuote() à mão.
// A paridade é verificada em tests/rules/firestore.rules.test.ts.

// O size() das regras conta unidades UTF-16, como o .length (um emoji vale 2).
// O .min() e o .max() do Zod contam caracteres Unicode, por isso não servem aqui.
// Também é daqui que o formulário tira os números das mensagens de erro.
export const quoteLimits = {
  name: { min: 1, max: 120 },
  company: { min: 0, max: 160 },
  phone: { min: 7, max: 40 },
  email: { min: 0, max: 254 },
  location: { min: 1, max: 160 },
  plotSize: { min: 0, max: 100 },
  details: { min: 0, max: 2000 },
};

const text = ({ min, max }: { min: number; max: number }) =>
  z
    .string()
    .check(
      z.refine((value) => value.length >= min && value.length <= max, `Deve ter entre ${min} e ${max} caracteres`),
    );

const serviceCode = new RegExp(`^(${serviceOptions.map(({ value }) => value).join("|")})$`);

// O schema valida o valor tal como é gravado e não faz trim: quem apara os espaços é o formulário, antes.
// As regras também não aparam, por isso aceitam um nome só com espaços.
export const quoteInputSchema = z
  .strictObject({
    clientType: z.enum(["particular", "empresa"]),
    name: text(quoteLimits.name),
    company: text(quoteLimits.company),
    phone: text(quoteLimits.phone),
    email: z.pipe(text(quoteLimits.email), z.string().check(z.regex(/^[^@ ]+@[^@ ]+\.[^@ ]+$/))),
    location: text(quoteLimits.location),
    serviceCode: z.string().check(z.regex(serviceCode)),
    plotSize: text(quoteLimits.plotSize),
    details: text(quoteLimits.details),
  })
  .check(
    z.refine((quote) => quote.clientType !== "empresa" || quote.company !== "", {
      path: ["company"],
      message: "Indique o nome da empresa",
    }),
  );

export const quoteStatusSchema = z.enum(Object.keys(statusLabels) as (keyof typeof statusLabels)[]);

// Leitura tolerante: um documento antigo ou incompleto continua a aparecer no painel em vez de ser rejeitado.
const storedText = z.catch(z.union([z.string(), z.pipe(z.number(), z.transform(String))]), "");

export const quoteSchema = z.object({
  id: z.string(),
  clientType: storedText,
  name: storedText,
  company: storedText,
  phone: storedText,
  email: storedText,
  location: storedText,
  serviceCode: storedText,
  plotSize: storedText,
  details: storedText,
  status: storedText,
  // Timestamp do Firestore, reconhecido pela forma para o schema não depender do SDK.
  createdAt: z.catch(
    z.optional(
      z.custom<{ toDate: () => Date }>(
        (value) =>
          typeof value === "object" && value !== null && "toDate" in value && typeof value.toDate === "function",
      ),
    ),
    undefined,
  ),
});

export type QuoteInput = z.infer<typeof quoteInputSchema>;
export type Quote = z.infer<typeof quoteSchema>;
