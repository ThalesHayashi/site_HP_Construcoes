import { test as base, expect } from "@playwright/test";
import { clearEmulators } from "./emulator";

const production = /^https:\/\/(identitytoolkit|firestore|securetoken)\.googleapis\.com\//;

export const test = base.extend<{ isolation: undefined }>({
  isolation: [
    async ({ context }, use) => {
      const leaks: string[] = [];
      await context.route(production, async (route) => {
        leaks.push(route.request().url());
        await route.abort();
      });
      await clearEmulators();
      await use(undefined);
      expect(leaks, "pedidos ao Firebase de produção").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
