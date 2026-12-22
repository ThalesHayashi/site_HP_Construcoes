import type { Page } from "@playwright/test";
import { readQuotes } from "./support/emulator";
import { expect, test } from "./support/fixtures";

const day = 24 * 60 * 60 * 1000;
const success = "Pedido enviado. A equipa da HP Construções irá entrar em contacto.";
const failure = "Não foi possível enviar o pedido. Tente novamente mais tarde ou contacte-nos por telefone.";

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
  await expect(company).toHaveJSProperty("validity.valueMissing", true);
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

// Comportamento atual, defeito conhecido: o navegador aceita, as regras recusam e o erro não diz qual campo corrigir.
for (const [caseName, values] of [
  ["telefone com 5 dígitos", { phone: "12345" }],
  ["nome só com espaços", { name: "   " }],
] as const) {
  test(`${caseName} mostra o erro genérico, não grava e mantém o que foi escrito`, async ({ page }) => {
    await fillForm(page, values);
    await submit(page).click();

    await expect(page.getByRole("status")).toHaveText(failure);
    expect(await readQuotes()).toEqual([]);
    await expect(field(page, /nome completo/i)).toHaveValue("name" in values ? values.name : "Maria Silva");
    await expect(field(page, /telefone/i)).toHaveValue("phone" in values ? values.phone : "912 345 678");
    await expect(field(page, /mais detalhes/i)).toHaveValue("Muro antigo para demolir.");
    await expect(consent(page)).toBeChecked();
    await expect(submit(page)).toBeEnabled();
  });
}

test("campos obrigatórios vazios não enviam", async ({ page }) => {
  await submit(page).click();
  await expect(field(page, /nome completo/i)).toBeFocused();
  await expect(page.getByRole("status")).toHaveCount(0);
  expect(await readQuotes()).toEqual([]);
});

test("sem aceitar a política de privacidade não envia", async ({ page }) => {
  await fillForm(page);
  await consent(page).uncheck();
  await submit(page).click();
  await expect(consent(page)).toBeFocused();
  await expect(page.getByRole("status")).toHaveCount(0);
  expect(await readQuotes()).toEqual([]);
});

// O código do Firebase só é descarregado no primeiro envio.
test("sem rede no primeiro envio mostra o erro genérico", async ({ page, context }) => {
  await fillForm(page);
  await context.setOffline(true);
  await submit(page).click();
  await expect(page.getByRole("status")).toHaveText(failure);
  await expect(field(page, /nome completo/i)).toHaveValue("Maria Silva");
  await context.setOffline(false);
  expect(await readQuotes()).toEqual([]);
});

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
