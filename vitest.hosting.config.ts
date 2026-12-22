import { defineConfig } from "vitest/config";

// Cabeçalhos e rewrites de firebase.json: precisam do emulador de Hosting e de um build em dist/ (npm run test:hosting).
export default defineConfig({
  test: { environment: "node", include: ["tests/hosting/**/*.test.ts"] },
});
