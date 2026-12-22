import type { Locator, Page } from "@playwright/test";
import { readQuotes, setRules } from "./support/emulator";
import { expect, test } from "./support/fixtures";

const day = 24 * 60 * 60 * 1000;
const success = "Pedido enviado. A equipa da HP Construções irá entrar em contacto.";
const failure = "Não foi possível enviar o pedido. Verifique a ligação à internet e tente novamente.";

const field = (page: Page, name: RegExp) => page.getByRole("textbox", { name });
const submit = (page: Page) => page.getByRole("button", { name: /enviar pedido|a enviar/i });
const consent = (page: Page) => page.getByRole("checkbox", { name: /política de privacidade/i });

async function fillForm(page: Page, { name = "Maria Silva", phone = "912 345 678" } = {}) {
  await field(page, /nome completo/i).fill(name);
  await field(page, /telefone/i).fill(phone);
  await field(page, /e-mail/i).fill("maria@example.com");
  await field(page, /localidade/i).fill("Braga");
  await page.getByRole("combobox", { name: /serviço principal/i }).selectOption({ label: "Demolição" });
  await field(page, /tamanho aproximado/i).fill("500 m²");
  await field(page, /mais detalhes/i).fill("Muro antigo para demolir.");
  await consent(page).check();
}

async function expectError(control: Locator, message: string) {
  await expect(control).toHaveAttribute("aria-invalid", "true");
  await expect(control).toHaveAccessibleDescription(message);
}

async function expectNoError(control: Locator) {
  await expect(control).not.toHaveAttribute("aria-invalid");
  await expect(control).toHaveAccessibleDescription("");
}

/** Campos obrigatórios de um particular, pela ordem do ecrã, com o nome acessível e o erro quando vazios. */
const required = (page: Page) =>
  [
    [field(page, /nome completo/i), "Nome completo *", "Indique o seu nome."],
    [field(page, /telefone/i), "Telefone / WhatsApp *", "Indique um número de telefone."],
    [field(page, /e-mail/i), "E-mail *", "Indique o seu e-mail."],
    [field(page, /localidade/i), "Localidade / concelho do terreno *", "Indique a localidade ou o concelho."],
    [page.getByRole("combobox", { name: /serviço principal/i }), "Serviço principal *", "Escolha o serviço principal."],
    [
      consent(page),
      "Li a política de privacidade e autorizo o tratamento destes dados para resposta ao pedido.",
      "Aceite a política de privacidade para enviar o pedido.",
    ],
  ] as const;

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("particular envia um pedido de orçamento e o documento fica guardado completo", async ({ page }) => {
  await page.getByRole("radio", { name: "Particular" }).check();
  await fillForm(page);

  const before = Date.now();
  await page.getByRole("button", { name: /enviar pedido/i }).click();
  await expect(page.getByRole("status")).toHaveText(success);

  const quotes = await readQuotes();
  expect(quotes).toEqual([
    {
      clientType: "particular",
      name: "Maria Silva",
      company: "",
      phone: "912 345 678",
      email: "maria@example.com",
      location: "Braga",
      serviceCode: "demolicao",
      plotSize: "500 m²",
      details: "Muro antigo para demolir.",
      privacyNoticeVersion: "2026-12-21",
      privacyNoticeAccepted: true,
      status: "new",
      createdAt: expect.any(Date),
      expiresAt: expect.any(Date),
    },
  ]);
  const [saved] = quotes as { createdAt: Date; expiresAt: Date }[];
  const createdAt = Number(saved?.createdAt);
  const expiresAt = Number(saved?.expiresAt);
  expect(Math.abs(createdAt - before)).toBeLessThan(60_000);
  expect(Math.abs(expiresAt - createdAt - 730 * day)).toBeLessThan(60_000);
});

test("empresa tem de indicar o nome da empresa; depois do envio o formulário fica limpo", async ({ page }) => {
  await page.getByRole("radio", { name: "Empresa" }).check();
  await fillForm(page);
  await submit(page).click();

  const company = field(page, /nome da empresa/i);
  await expect(company).toBeFocused();
  await expectError(company, "Indique o nome da empresa.");
  expect(await readQuotes()).toEqual([]);

  await company.fill("  Obras Lda  ");
  await submit(page).click();
  await expect(page.getByRole("status")).toHaveText(success);
  expect(await readQuotes()).toMatchObject([{ clientType: "empresa", company: "Obras Lda" }]);

  await expect(page.getByRole("radio", { name: "Particular" })).toBeChecked();
  await expect(company).toHaveCount(0);
  for (const name of [/nome completo/i, /telefone/i, /e-mail/i, /localidade/i, /tamanho/i, /mais detalhes/i]) {
    await expect(field(page, name)).toHaveValue("");
  }
  await expect(page.getByRole("combobox", { name: /serviço principal/i })).toHaveValue("");
  await expect(consent(page)).not.toBeChecked();
});

test("enviar vazio mostra o erro em cada campo, foca o primeiro e não grava nada", async ({ page }) => {
  for (const [control, name] of required(page)) await expect(control).toHaveAccessibleName(name);
  await submit(page).click();

  for (const [control, name, message] of required(page)) {
    await expectError(control, message);
    // O erro é descrição: não entra no nome do campo.
    await expect(control).toHaveAccessibleName(name);
  }
  await expect(field(page, /nome completo/i)).toBeFocused();
  await expectNoError(field(page, /tamanho aproximado/i));
  await expectNoError(field(page, /mais detalhes/i));
  await expect(page.getByRole("status")).toHaveCount(0);
  expect(await readQuotes()).toEqual([]);
});

test("corrigir um campo retira o erro dele e mantém os outros", async ({ page }) => {
  await submit(page).click();
  const name = field(page, /nome completo/i);
  await name.fill("Maria Silva");

  await expectNoError(name);
  await expect(page.getByText("Indique o seu nome.")).toHaveCount(0);
  await expectError(field(page, /telefone/i), "Indique um número de telefone.");
});

for (const [caseName, label, value, message] of [
  ["telefone com 5 dígitos", /telefone/i, "12345", "O telefone deve ter pelo menos 7 caracteres."],
  ["nome só com espaços", /nome completo/i, "   ", "Indique o seu nome."],
  ["e-mail sem ponto no domínio", /e-mail/i, "a@b", "Indique um e-mail válido, como nome@exemplo.pt."],
  [
    "detalhes acima do limite",
    /mais detalhes/i,
    "a".repeat(2001),
    "Os detalhes não podem ter mais de 2000 caracteres.",
  ],
] as const) {
  test(`${caseName} é recusado no próprio campo, sem gravar e sem apagar o que foi escrito`, async ({ page }) => {
    await fillForm(page);
    await field(page, label).fill(value);
    await submit(page).click();

    await expectError(field(page, label), message);
    await expect(field(page, label)).toBeFocused();
    await expect(field(page, label)).toHaveValue(value);
    await expect(field(page, /localidade/i)).toHaveValue("Braga");
    await expect(page.getByRole("status")).toHaveCount(0);
    expect(await readQuotes()).toEqual([]);
  });
}

test("sem aceitar a política de privacidade não envia", async ({ page }) => {
  await fillForm(page);
  await consent(page).uncheck();
  await submit(page).click();
  await expect(consent(page)).toBeFocused();
  await expectError(consent(page), "Aceite a política de privacidade para enviar o pedido.");
  expect(await readQuotes()).toEqual([]);
});

test.describe("base de dados a recusar", () => {
  test.afterEach(() => setRules());

  // O formulário já valida; isto cobre o que ele mostra quando é o servidor a recusar (os limites estão em tests/rules).
  test("um pedido válido recusado pelo servidor mostra o erro e mantém o que foi escrito", async ({ page }) => {
    await setRules(`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents { match /{document=**} { allow read, write: if false; } }
}`);
    await fillForm(page);
    await submit(page).click();

    await expect(page.getByRole("status")).toHaveText(failure);
    await expect(field(page, /nome completo/i)).toHaveValue("Maria Silva");
    await expect(consent(page)).toBeChecked();
    await expect(submit(page)).toBeEnabled();
    expect(await readQuotes()).toEqual([]);
  });
});

// O código do envio só é descarregado no primeiro envio e o da validação ao chegar ao formulário.
for (const [caseName, offlineBeforeTyping] of [
  ["só no envio", false],
  ["desde antes de preencher", true],
] as const) {
  test(`sem rede ${caseName} mostra o erro e, com rede, envia sem recarregar`, async ({ page, context }) => {
    if (offlineBeforeTyping) await context.setOffline(true);
    await fillForm(page);
    await context.setOffline(true);
    await submit(page).click();
    await expect(page.getByRole("status")).toHaveText(failure);
    await expect(field(page, /nome completo/i)).toHaveValue("Maria Silva");
    expect(await readQuotes()).toEqual([]);

    await context.setOffline(false);
    await submit(page).click();
    await expect(page.getByRole("status")).toHaveText(success);
    expect(await readQuotes()).toHaveLength(1);
  });
}

// Comportamento atual, defeito conhecido: com o Firebase já carregado e sem rede, o botão fica em "A enviar..."
// sem prazo nem aviso. O pedido só segue se a rede voltar com a página ainda aberta.
test("sem rede num envio seguinte fica em A enviar até a rede voltar", async ({ page, context }) => {
  await page.clock.install();
  await fillForm(page);
  await submit(page).click();
  await expect(page.getByRole("status")).toHaveText(success);

  await fillForm(page, { name: "Segundo Pedido" });
  await context.setOffline(true);
  await submit(page).click();
  await expect(submit(page)).toHaveText("A enviar...");
  await page.clock.fastForward("10:00");
  await expect(submit(page)).toBeDisabled();
  await expect(submit(page)).toHaveText("A enviar...");
  await expect(page.getByRole("status")).toHaveCount(0);
  expect(await readQuotes()).toHaveLength(1);

  await context.setOffline(false);
  await page.clock.resume();
  await expect(page.getByRole("status")).toHaveText(success, { timeout: 20_000 });
  expect(await readQuotes()).toHaveLength(2);
});
