import { defineConfig, devices } from "@playwright/test";
import { adminEmail, projectId } from "./e2e/support/env";

const url = "http://localhost:4174";

export default defineConfig({
  testDir: "e2e",
  // As capturas de referência são só de Windows e o CI roda em Linux: a comparação visual roda localmente.
  testIgnore: process.env.CI ? "**/visual.spec.ts" : [],
  // O estado dos emuladores é partilhado e cada teste limpa-o: um de cada vez.
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // O relatório HTML é o que o CI publica quando um teste falha.
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: url, trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run dev -- --config vite.e2e.config.ts --port 4174 --strictPort",
    url,
    // Sempre um servidor próprio: um já aberto usaria o Firebase real do .env.local.
    reuseExistingServer: false,
    env: {
      VITE_FIREBASE_API_KEY: "test-api-key",
      VITE_FIREBASE_AUTH_DOMAIN: "localhost",
      VITE_FIREBASE_PROJECT_ID: projectId,
      VITE_FIREBASE_APP_ID: "test-app-id",
      VITE_ADMIN_EMAIL: adminEmail,
    },
  },
});
