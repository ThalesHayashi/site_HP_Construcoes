import { readQuotes } from "./support/emulator";
import { expect, test } from "./support/fixtures";

const day = 24 * 60 * 60 * 1000;

test("particular envia um pedido de orçamento e o documento fica guardado completo", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Particular" }).check();
  await page.getByRole("textbox", { name: /nome completo/i }).fill("Maria Silva");
  await page.getByRole("textbox", { name: /telefone/i }).fill("912 345 678");
  await page.getByRole("textbox", { name: /e-mail/i }).fill("maria@example.com");
  await page.getByRole("textbox", { name: /localidade/i }).fill("Braga");
  await page.getByRole("combobox", { name: /serviço principal/i }).selectOption({ label: "Demolição" });
  await page.getByRole("textbox", { name: /tamanho aproximado/i }).fill("500 m²");
  await page.getByRole("textbox", { name: /mais detalhes/i }).fill("Muro antigo para demolir.");
  await page.getByRole("checkbox", { name: /política de privacidade/i }).check();

  const before = Date.now();
  await page.getByRole("button", { name: /enviar pedido/i }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Pedido enviado. A equipa da HP Construções irá entrar em contacto.",
  );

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
