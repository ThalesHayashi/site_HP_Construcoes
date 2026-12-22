import { readFileSync } from "node:fs";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestContext,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "vitest";
import { adminEmail, firestoreEmulator } from "../../e2e/support/env";
import { serviceOptions } from "../../src/lib/quoteConstants";
import { quoteInputSchema, quoteStatusSchema } from "../../src/schemas/quote";

const minute = 60_000;
const day = 24 * 60 * minute;
const fromNow = (ms: number) => Timestamp.fromMillis(Date.now() + ms);
const text = (length: number) => "a".repeat(length);
const email = (length: number) => `${text(length - "@example.com".length)}@example.com`;

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-hp-regras",
    firestore: { ...firestoreEmulator, rules: readFileSync("firestore.rules", "utf8") },
  });
});
beforeEach(() => env.clearFirestore());
afterAll(() => env.cleanup());

const quote = (overrides: Record<string, unknown> = {}): Record<string, unknown> => ({
  clientType: "particular",
  name: "Maria Silva",
  company: "",
  phone: "912 345 678",
  email: "maria@example.com",
  location: "Braga",
  serviceCode: "demolicao",
  plotSize: "",
  details: "",
  privacyNoticeVersion: "2026-12-21",
  privacyNoticeAccepted: true,
  status: "new",
  createdAt: serverTimestamp(),
  expiresAt: fromNow(730 * day),
  ...overrides,
});

const create = (data: Record<string, unknown>) =>
  addDoc(collection(env.unauthenticatedContext().firestore(), "quoteRequests"), data);

// Paridade com o schema Zod: os mesmos casos têm de dar o mesmo resultado nos dois.
// Os campos que não vêm do formulário só existem nas regras, por isso esses casos ficam de fora.
const notFromForm = ["privacyNoticeVersion", "privacyNoticeAccepted", "status", "createdAt", "expiresAt"];

function expectSameInSchema(changed: string[], data: Record<string, unknown>, accepted: boolean) {
  if (changed.some((field) => notFromForm.includes(field))) return;
  const input = Object.fromEntries(Object.entries(data).filter(([field]) => !notFromForm.includes(field)));
  expect(quoteInputSchema.safeParse(input).success).toBe(accepted);
}

describe("criação de pedidos", () => {
  test.each([
    ["particular", {}],
    ["empresa", { clientType: "empresa", company: "Obras Lda" }],
  ])("aceita um pedido válido de %s", async (_, overrides) => {
    await assertSucceeds(create(quote(overrides)));
    expectSameInSchema(Object.keys(overrides), quote(overrides), true);
  });

  test.each<[string, Record<string, unknown>]>([
    ["nome com 1", { name: "a" }],
    ["nome com 120", { name: text(120) }],
    // Comportamento atual, defeito conhecido: as regras aceitam nome e localidade só com espaços.
    ["nome só com espaços", { name: "   " }],
    ["localidade só com espaços", { location: "   " }],
    ["empresa com 160", { clientType: "empresa", company: text(160) }],
    ["particular com empresa preenchida", { company: "Obras Lda" }],
    ["telefone com 7", { phone: text(7) }],
    ["telefone com 40", { phone: text(40) }],
    ["e-mail com 254", { email: email(254) }],
    ["localidade com 160", { location: text(160) }],
    ["área com 100", { plotSize: text(100) }],
    ["detalhes com 2000", { details: text(2000) }],
    // O size() das regras conta unidades UTF-16, como o .length: um emoji vale 2.
    ["nome com 120 acentuadas", { name: "é".repeat(120) }],
    ["nome com 60 emojis", { name: "😀".repeat(60) }],
    ["telefone com 4 emojis", { phone: "😀".repeat(4) }],
    ["e-mail com quebra de linha", { email: "ma\nria@example.com" }],
    ...["limpeza-terreno", "remocao-pedras", "nivelamento", "preparacao-construcao", "outro"].map(
      (serviceCode): [string, Record<string, unknown>] => [`serviço ${serviceCode}`, { serviceCode }],
    ),
  ])("aceita %s", async (_, overrides) => {
    await assertSucceeds(create(quote(overrides)));
    expectSameInSchema(Object.keys(overrides), quote(overrides), true);
  });

  // Gerado a partir do código: um serviço novo sem a mudança em firestore.rules falha aqui.
  // A lista literal acima fica, porque apanha uma remoção acidental.
  test.each(serviceOptions.map(({ value }) => value))("aceita o serviço %s oferecido no formulário", async (code) => {
    await assertSucceeds(create(quote({ serviceCode: code })));
    expectSameInSchema(["serviceCode"], quote({ serviceCode: code }), true);
  });

  test.each([
    ["a um minuto do fim", minute],
    ["a 731 dias", 731 * day - minute],
  ])("aceita expiresAt %s", async (_, ms) => {
    await assertSucceeds(create(quote({ expiresAt: fromNow(ms) })));
  });

  test.each<[string, Record<string, unknown>]>([
    ["tipo de cliente desconhecido", { clientType: "outro" }],
    ["tipo de cliente numérico", { clientType: 1 }],
    ["nome vazio", { name: "" }],
    ["nome com 121", { name: text(121) }],
    ["nome numérico", { name: 1 }],
    ["nome com 61 emojis", { name: "😀".repeat(61) }],
    ["telefone com 3 emojis", { phone: "😀".repeat(3) }],
    ["empresa sem nome", { clientType: "empresa", company: "" }],
    ["empresa com 161", { clientType: "empresa", company: text(161) }],
    ["empresa que não é texto", { company: null }],
    ["telefone com 6", { phone: text(6) }],
    ["telefone com 41", { phone: text(41) }],
    ["telefone numérico", { phone: 912345678 }],
    ["e-mail com 255", { email: email(255) }],
    ["e-mail sem @", { email: "maria.example.com" }],
    ["e-mail sem domínio com ponto", { email: "maria@example" }],
    ["e-mail com espaço", { email: "ma ria@example.com" }],
    ["e-mail numérico", { email: 1 }],
    ["localidade vazia", { location: "" }],
    ["localidade com 161", { location: text(161) }],
    ["localidade numérica", { location: 1 }],
    ["serviço desconhecido", { serviceCode: "pintura" }],
    ["serviço com sufixo", { serviceCode: "demolicao-x" }],
    ["área com 101", { plotSize: text(101) }],
    ["área numérica", { plotSize: 500 }],
    ["detalhes com 2001", { details: text(2001) }],
    ["detalhes que não são texto", { details: [] }],
    ["outra versão da política", { privacyNoticeVersion: "2025-01-01" }],
    ["política não aceite", { privacyNoticeAccepted: false }],
    ["política aceite como texto", { privacyNoticeAccepted: "true" }],
    ["estado diferente de new", { status: "contacted" }],
    ["createdAt escolhido pelo cliente", { createdAt: fromNow(-minute) }],
    ["campo a mais", { extra: "x" }],
  ])("recusa %s", async (_, overrides) => {
    await assertFails(create(quote(overrides)));
    expectSameInSchema(Object.keys(overrides), quote(overrides), false);
  });

  test.each<[string, () => unknown]>([
    ["no passado", () => fromNow(-minute)],
    ["a mais de 731 dias", () => fromNow(731 * day + minute)],
    ["que não é data", () => "2027-01-01"],
  ])("recusa expiresAt %s", async (_, expiresAt) => {
    await assertFails(create(quote({ expiresAt: expiresAt() })));
  });

  test.each(Object.keys(quote()))("recusa um pedido sem o campo %s", async (field) => {
    const data = quote();
    delete data[field];
    await assertFails(create(data));
    expectSameInSchema([field], data, false);
  });
});

const admin = () => env.authenticatedContext("admin", { email: adminEmail, email_verified: true });

async function seed() {
  await env.withSecurityRulesDisabled(async (context) => {
    await setDoc(doc(context.firestore(), "quoteRequests/q1"), quote());
  });
}

const operations: Record<string, (context: RulesTestContext) => Promise<unknown>> = {
  ler: (context: RulesTestContext) => getDoc(doc(context.firestore(), "quoteRequests/q1")),
  listar: (context: RulesTestContext) => getDocs(collection(context.firestore(), "quoteRequests")),
  atualizar: (context: RulesTestContext) =>
    updateDoc(doc(context.firestore(), "quoteRequests/q1"), { status: "closed", updatedAt: serverTimestamp() }),
  apagar: (context: RulesTestContext) => deleteDoc(doc(context.firestore(), "quoteRequests/q1")),
};

describe("acesso aos pedidos", () => {
  beforeEach(seed);

  const intruders: [string, () => RulesTestContext][] = [
    ["anónimo", () => env.unauthenticatedContext()],
    ["utilizador comum", () => env.authenticatedContext("u", { email: "x@example.com", email_verified: true })],
    ["admin por verificar", () => env.authenticatedContext("a", { email: adminEmail, email_verified: false })],
  ];

  describe.each(intruders)("%s", (_, context) => {
    test.each(Object.entries(operations))("não pode %s", async (_name, operation) => {
      await assertFails(operation(context()));
    });
  });

  test.each(Object.entries(operations))("o admin verificado pode %s", async (_, operation) => {
    await assertSucceeds(operation(admin()));
  });
});

describe("atualização pelo admin", () => {
  beforeEach(seed);

  const update = (data: Record<string, unknown>) => updateDoc(doc(admin().firestore(), "quoteRequests/q1"), data);

  test.each(["new", "contacted", "closed"])("aceita o estado %s com updatedAt", async (status) => {
    await assertSucceeds(update({ status, updatedAt: serverTimestamp() }));
  });

  test.each(quoteStatusSchema.options)("aceita o estado %s oferecido no painel", async (status) => {
    await assertSucceeds(update({ status, updatedAt: serverTimestamp() }));
  });

  test("o schema também recusa o estado desconhecido", () => {
    expect(quoteStatusSchema.safeParse("apagado").success).toBe(false);
  });

  test.each<[string, () => Record<string, unknown>]>([
    ["estado desconhecido", () => ({ status: "apagado", updatedAt: serverTimestamp() })],
    ["estado sem updatedAt", () => ({ status: "closed" })],
    ["updatedAt escolhido pelo cliente", () => ({ status: "closed", updatedAt: fromNow(-minute) })],
    ["outro campo além do estado", () => ({ status: "closed", name: "X", updatedAt: serverTimestamp() })],
  ])("recusa %s", async (_, data) => {
    await assertFails(update(data()));
  });
});

describe("outras coleções", () => {
  test.each(["outra/doc", "quoteRequests/q1/notas/n1"])("nega tudo em %s, mesmo ao admin", async (path) => {
    for (const context of [env.unauthenticatedContext(), admin()]) {
      await assertFails(getDoc(doc(context.firestore(), path)));
      await assertFails(setDoc(doc(context.firestore(), path), { a: 1 }));
    }
  });
});
