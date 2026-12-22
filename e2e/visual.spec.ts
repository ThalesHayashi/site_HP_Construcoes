import type { Locator, Page } from "@playwright/test";
import { openDashboard } from "./support/dashboard";
import { seedQuote } from "./support/emulator";
import { expect, test } from "./support/fixtures";

// As fontes do Google são bloqueadas em support/fixtures: as capturas usam a fonte alternativa do sistema.
// As imagens dependem do sistema operativo (o nome do ficheiro leva a plataforma).
// Fuso e idioma fixos: a data de cada cartão é formatada no navegador.
test.use({ locale: "pt-PT", timezoneId: "Europe/Lisbon", contextOptions: { reducedMotion: "reduce" } });

const pages = [
  { path: "/", name: "inicio", ready: /enviar pedido/i },
  { path: "/privacidade", name: "privacidade", ready: null },
  { path: "/admin", name: "admin-login", ready: /iniciar sessão/i },
];

type CaptureOptions = { fullPage?: boolean; element?: Locator };

async function capture(page: Page, file: string, { fullPage = true, element }: CaptureOptions = {}) {
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((img) => img.decode())]));
  // Tolerância zero em píxeis (o limiar de cor por omissão, 0.2, absorve só ruído de suavização).
  // Sem rato sobre os botões, para não captar o estado hover.
  await page.mouse.move(0, 0);
  // No topo: com a página deslocada, o link fixo "Saltar para o conteúdo", escondido acima do ecrã, entrava na captura.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  // Recorte da página inteira, em vez da captura direta do elemento, que desloca a página.
  const clip = await element?.evaluate((node) => {
    const { x, y, width, height } = node.getBoundingClientRect();
    return { x: x + window.scrollX, y: y + window.scrollY, width, height };
  });
  await expect(page).toHaveScreenshot(file, { fullPage, clip, maxDiffPixels: 0 });
}

async function seedDashboard() {
  await seedQuote({
    name: "Maria da Conceição Albuquerque de Vasconcelos e Sousa Figueiredo",
    location: "São Pedro de Penaferrim, concelho de Sintra, distrito de Lisboa",
    email: "maria.da.conceicao.albuquerque.vasconcelos@example.com",
    plotSize: "Cerca de 2500 m², com uma parte inclinada junto à estrada",
    details: "Terreno com vegetação densa, pedras grandes e um muro antigo em ruínas. ".repeat(6).trim(),
    createdAt: new Date("2026-03-15T10:30:00Z"),
  });
  await seedQuote({
    clientType: "empresa",
    name: "Rui Costa",
    company: "Obras Lda",
    location: "Guimarães",
    email: "rui@example.com",
    serviceCode: "demolicao",
    plotSize: "500 m²",
    details: "Muro antigo para demolir.",
    status: "contacted",
    createdAt: new Date("2026-02-01T09:05:00Z"),
  });
  await seedQuote({ name: "Ana Lima", status: "closed", createdAt: new Date("2026-01-10T18:45:00Z") });
}

for (const width of [1280, 390]) {
  test(`aparência do painel com pedidos com ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await seedDashboard();
    await page.goto("/admin");
    await openDashboard(page);
    await expect(page.getByRole("article")).toHaveCount(3);
    await capture(page, `painel-pedidos-${width}.png`);
  });

  test(`aparência do painel vazio com ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/admin");
    await openDashboard(page);
    await expect(page.getByText("Ainda não há pedidos registados.")).toBeVisible();
    await capture(page, `painel-vazio-${width}.png`);
  });
}

for (const width of [1280, 390]) {
  for (const { path, name, ready } of pages) {
    test(`aparência de ${path} com ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      await expect(
        ready ? page.getByRole("button", { name: ready }) : page.getByRole("heading", { level: 1 }),
      ).toBeVisible();
      await capture(page, `${name}-${width}.png`);
    });
  }
}

test("aparência do menu aberto com 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Abrir menu" }).click();
  await expect(page.getByRole("navigation", { name: "Navegação principal" })).toBeVisible();
  await capture(page, "menu-aberto-390.png", { fullPage: false });
});

for (const width of [1280, 390]) {
  test(`aparência do formulário de empresa com ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.getByRole("radio", { name: "Empresa" }).check();
    await expect(page.getByRole("textbox", { name: /nome da empresa/i })).toBeVisible();
    await capture(page, `formulario-empresa-${width}.png`, { element: page.locator("#contato") });
  });

  test(`aparência do formulário com a mensagem de envio com ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.getByRole("textbox", { name: /nome completo/i }).fill("Maria Silva");
    await page.getByRole("textbox", { name: /telefone/i }).fill("912 345 678");
    await page.getByRole("textbox", { name: /e-mail/i }).fill("maria@example.com");
    await page.getByRole("textbox", { name: /localidade/i }).fill("Braga");
    await page.getByRole("combobox", { name: /serviço principal/i }).selectOption({ label: "Demolição" });
    await page.getByRole("checkbox", { name: /política de privacidade/i }).check();
    await page.getByRole("button", { name: /enviar pedido/i }).click();
    await expect(page.getByRole("status")).toContainText("Pedido enviado.");
    await capture(page, `formulario-enviado-${width}.png`, { element: page.locator("#contato") });
  });
}

for (const width of [1280, 390]) {
  test(`aparência do aviso de expirados com ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const expiresAt = new Date(Date.now() - 60_000);
    await seedQuote({ expiresAt });
    await seedQuote({ expiresAt });
    await page.goto("/admin");
    await openDashboard(page);
    await expect(page.getByRole("button", { name: "Apagar expirados" })).toBeVisible();
    await capture(page, `aviso-expirados-${width}.png`, { element: page.locator(".admin-expired") });
  });
}

for (const width of [1280, 390]) {
  test(`aparência do botão de carregar mais com ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await Promise.all(Array.from({ length: 101 }, () => seedQuote()));
    await page.goto("/admin");
    await openDashboard(page);
    await expect(page.getByRole("button", { name: "Carregar mais pedidos" })).toBeVisible();
    await capture(page, `carregar-mais-${width}.png`, { element: page.locator(".admin-load-more") });
  });
}

for (const width of [1280, 390]) {
  test(`aparência do formulário com erros com ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.getByRole("button", { name: /enviar pedido/i }).click();
    await expect(page.getByText("Aceite a política de privacidade para enviar o pedido.")).toBeVisible();
    await expect(page.getByRole("textbox", { name: /nome completo/i })).toBeFocused();
    await capture(page, `formulario-erros-${width}.png`, { element: page.locator("#contato") });
  });
}
