import { z } from "zod";
import { serviceOptions, statusLabels } from "../lib/quoteConstants";

// firestore.rules não importa Zod: os limites abaixo repetem os de validQuote() à mão.
// A paridade é verificada em tests/rules/firestore.rules.test.ts.

// O size() das regras conta unidades UTF-16, como o .length (um emoji vale 2).
// O .min() e o .max() do Zod contam caracteres Unicode, por isso não servem aqui.
const text = (min: number, max: number) =>
  z.string().refine((value) => value.length >= min && value.length <= max, `Deve ter entre ${min} e ${max} caracteres`);

const serviceCode = new RegExp(`^(${serviceOptions.map(({ value }) => value).join("|")})$`);

// O schema valida o valor tal como é gravado e não faz trim: quem apara os espaços é o formulário, antes.
// As regras também não aparam, por isso aceitam um nome só com espaços.
export const quoteInputSchema = z
  .strictObject({
    clientType: z.enum(["particular", "empresa"]),
    name: text(1, 120),
    company: text(0, 160),
    phone: text(7, 40),
    email: text(0, 254).pipe(z.string().regex(/^[^@ ]+@[^@ ]+\.[^@ ]+$/)),
    location: text(1, 160),
    serviceCode: z.string().regex(serviceCode),
    plotSize: text(0, 100),
    details: text(0, 2000),
  })
  .refine((quote) => quote.clientType !== "empresa" || quote.company !== "", {
    path: ["company"],
    message: "Indique o nome da empresa",
  });

export const quoteStatusSchema = z.enum(Object.keys(statusLabels) as (keyof typeof statusLabels)[]);

// Leitura tolerante: um documento antigo ou incompleto continua a aparecer no painel em vez de ser rejeitado.
const storedText = z.union([z.string(), z.number().transform(String)]).catch("");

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
  createdAt: z
    .custom<{ toDate: () => Date }>(
      (value) => typeof value === "object" && value !== null && "toDate" in value && typeof value.toDate === "function",
    )
    .optional()
    .catch(undefined),
});

export type QuoteInput = z.infer<typeof quoteInputSchema>;
export type QuoteStatus = z.infer<typeof quoteStatusSchema>;
export type Quote = z.infer<typeof quoteSchema>;
