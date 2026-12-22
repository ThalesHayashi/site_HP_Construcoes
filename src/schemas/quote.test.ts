import { describe, expect, test } from "vitest";
import { quoteInputSchema, quoteSchema, quoteStatusSchema } from "./quote";

const input = {
  clientType: "particular",
  name: "Maria Silva",
  company: "",
  phone: "912 345 678",
  email: "maria@example.com",
  location: "Braga",
  serviceCode: "demolicao",
  plotSize: "",
  details: "",
};

describe("entrada do formulário", () => {
  test("não faz trim: o valor é validado tal como é gravado", () => {
    expect(quoteInputSchema.parse({ ...input, name: "  a  " }).name).toBe("  a  ");
  });

  test("conta unidades UTF-16, como as regras", () => {
    expect(quoteInputSchema.safeParse({ ...input, name: "😀".repeat(60) }).success).toBe(true);
    expect(quoteInputSchema.safeParse({ ...input, name: "😀".repeat(61) }).success).toBe(false);
  });

  test("exige o nome da empresa só a empresas", () => {
    expect(quoteInputSchema.safeParse({ ...input, clientType: "empresa" }).success).toBe(false);
  });
});

test("só aceita os estados conhecidos", () => {
  expect(quoteStatusSchema.safeParse("closed").success).toBe(true);
  expect(quoteStatusSchema.safeParse("apagado").success).toBe(false);
});

describe("leitura de documentos", () => {
  const createdAt = { toDate: () => new Date(0) };

  test("mantém os valores de um documento completo", () => {
    const stored = { ...input, id: "q1", status: "new", createdAt };
    expect(quoteSchema.parse(stored)).toEqual(stored);
  });

  test("aceita um documento incompleto", () => {
    expect(quoteSchema.parse({ id: "q1" })).toMatchObject({ name: "", phone: "", status: "" });
    expect(quoteSchema.parse({ id: "q1" }).createdAt).toBeUndefined();
  });

  test("não rejeita tipos inesperados", () => {
    expect(quoteSchema.parse({ id: "q1", plotSize: 500, details: null, createdAt: "ontem" })).toMatchObject({
      plotSize: "500",
      details: "",
      createdAt: undefined,
    });
  });
});
