import { defineConfig } from "vitest/config";

export default defineConfig({
  // Os .jsx não importam React: sem isto o Vite usaria o runtime clássico e a página não renderizaria.
  esbuild: { jsx: "automatic" },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test/setup.ts"],
    // Valores falsos: nenhum teste deve apontar para o projeto Firebase real do .env.local.
    env: {
      VITE_FIREBASE_API_KEY: "test-api-key",
      VITE_FIREBASE_AUTH_DOMAIN: "localhost",
      VITE_FIREBASE_PROJECT_ID: "demo-hp-construcoes",
      VITE_FIREBASE_APP_ID: "test-app-id",
      VITE_ADMIN_EMAIL: "admin@example.com",
    },
  },
});
