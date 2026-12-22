import type { Page } from "@playwright/test";
import { createAccount } from "./emulator";
import { expect } from "./fixtures";

export const loading = (page: Page) => page.getByText("A carregar pedidos...");

export async function signIn(page: Page, { email, password }: { email: string; password: string }) {
  await page.getByRole("textbox", { name: "E-mail" }).fill(email);
  await page.getByLabel("Palavra-passe", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Iniciar sessão" }).click();
}

/**
 * Recarrega o painel e só devolve com a leitura terminada: o indicador de carga tem de ter aparecido e saído.
 * A ausência dele, sozinha, não prova nada: antes de a leitura começar o painel também mostra "Ainda não há pedidos".
 */
export async function reloadDashboard(page: Page): Promise<void> {
  await page.addInitScript((text) => {
    new MutationObserver((records) => {
      const added = records.flatMap((record) => [...record.addedNodes]);
      if (added.some((node) => node.textContent?.includes(text))) document.documentElement.dataset.loaded = "started";
    }).observe(document, { childList: true, subtree: true });
  }, "A carregar pedidos...");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-loaded", "started");
  await expect(loading(page)).toHaveCount(0);
}

/**
 * Entra como administrador e recarrega. Sem o reload, o fim do início de sessão apaga o indicador de carga com a
 * leitura ainda a decorrer (defeito conhecido), e não há como saber quando o painel está pronto.
 */
export async function openDashboard(page: Page): Promise<void> {
  await signIn(page, await createAccount());
  await expect(page.getByRole("heading", { name: "Pedidos de orçamento" })).toBeVisible();
  await reloadDashboard(page);
}
