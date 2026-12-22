import { expect, test } from "./support/fixtures";

test("visitante chega ao formulário de orçamento a partir do topo", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Navegação principal" })
    .getByRole("link", { name: "Preparar pedido" })
    .click();
  await expect(page.getByLabel(/nome completo/i)).toBeInViewport();
  await expect(page.getByRole("button", { name: /enviar pedido/i })).toBeEnabled();
});

test("painel de administração exige início de sessão", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("button", { name: "Iniciar sessão" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Pedidos de orçamento" })).toHaveCount(0);
});

test("menu no telemóvel abre, navega e fecha", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Navegação principal" });
  const open = page.getByRole("button", { name: "Abrir menu" });
  const close = page.getByRole("button", { name: "Fechar menu" });
  await expect(nav).toBeHidden();
  await expect(open).toHaveAttribute("aria-expanded", "false");

  await open.click();
  await expect(close).toHaveAttribute("aria-expanded", "true");
  await close.click();
  await expect(nav).toBeHidden();

  await open.click();
  await nav.getByRole("link", { name: "Dúvidas" }).click();
  await expect(page).toHaveURL(/#duvidas$/);
  await expect(page.locator("#duvidas")).toBeInViewport();
  await expect(nav).toBeHidden();
  await expect(open).toHaveAttribute("aria-expanded", "false");
});

test("a política de privacidade abre pelo formulário e volta ao site", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "política de privacidade" }).first().click();
  await expect(page).toHaveURL(/\/privacidade$/);
  await expect(page.getByRole("heading", { level: 1, name: "Política de privacidade" })).toBeVisible();

  await page.getByRole("link", { name: "Voltar ao site" }).click();
  await expect(page.getByRole("button", { name: /enviar pedido/i })).toBeVisible();
});

// Comportamento atual, defeito conhecido: não há página 404, qualquer rota desconhecida mostra a landing.
test("rota desconhecida mostra a página inicial", async ({ page }) => {
  await page.goto("/nao-existe");
  await expect(page.getByRole("heading", { level: 1, name: /o seu terreno/i })).toBeVisible();
  await expect(page).toHaveURL(/\/nao-existe$/);
});
