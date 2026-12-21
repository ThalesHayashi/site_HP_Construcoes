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
