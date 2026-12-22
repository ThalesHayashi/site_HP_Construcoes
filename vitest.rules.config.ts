import { defineConfig } from "vitest/config";

// Testes de firestore.rules: precisam do emulador (npm run test:rules), por isso ficam fora do npm test.
export default defineConfig({
  test: { environment: "node", include: ["tests/rules/**/*.test.ts"], fileParallelism: false },
});
