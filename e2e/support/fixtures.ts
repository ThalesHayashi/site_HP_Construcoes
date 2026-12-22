import { test as base, expect } from "@playwright/test";
import { clearEmulators } from "./emulator";

const production = /^https:\/\/(identitytoolkit|firestore|securetoken)\.googleapis\.com\//;

// Fontes do Google: os testes não dependem da rede e a página usa a fonte alternativa do sistema.
const fonts = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

export const test = base.extend<{ isolation: undefined }>({
  isolation: [
    async ({ context }, use) => {
      const leaks: string[] = [];
      await context.route(production, async (route) => {
        leaks.push(route.request().url());
        await route.abort();
      });
      await context.route(fonts, (route) => route.abort());
      await clearEmulators();
      await use(undefined);
      expect(leaks, "pedidos ao Firebase de produção").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
