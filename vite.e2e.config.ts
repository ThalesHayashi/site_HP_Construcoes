import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, mergeConfig, normalizePath, type Plugin } from "vite";
import { authEmulator, firestoreEmulator, projectId } from "./e2e/support/env";
import baseConfig from "./vite.config";

// Liga src/lib/firebase aos emuladores só no servidor de e2e: o código de produção fica intacto.
function firebaseEmulators(): Plugin {
  const candidates = ["js", "ts"].map((extension) =>
    normalizePath(fileURLToPath(new URL(`./src/lib/firebase.${extension}`, import.meta.url))),
  );

  return {
    name: "e2e-firebase-emulators",
    enforce: "pre",
    configResolved(config) {
      // Sem o ficheiro ou fora do projeto demo, o servidor não arranca: nunca falar com o Firebase real.
      if (!candidates.some((file) => existsSync(file))) {
        throw new Error("e2e: src/lib/firebase.(js|ts) não existe. Atualize vite.e2e.config.ts.");
      }
      if (config.env.VITE_FIREBASE_PROJECT_ID !== projectId) {
        throw new Error(`e2e: VITE_FIREBASE_PROJECT_ID tem de ser ${projectId}.`);
      }
    },
    transform(code, id) {
      if (!candidates.includes(id.split("?")[0] ?? "")) return null;
      if (!/export const auth\b/.test(code) || !/export const db\b/.test(code)) {
        this.error("e2e: src/lib/firebase já não exporta `auth` e `db`. Atualize vite.e2e.config.ts.");
      }
      return {
        code: `${code}
import { connectAuthEmulator as e2eConnectAuth } from "firebase/auth";
import { connectFirestoreEmulator as e2eConnectFirestore } from "firebase/firestore";
e2eConnectAuth(auth, "http://${authEmulator.host}:${authEmulator.port}", { disableWarnings: true });
e2eConnectFirestore(db, "${firestoreEmulator.host}", ${firestoreEmulator.port});
`,
        map: null,
      };
    },
  };
}

// envDir sem ficheiros .env: o .env.local, com o projeto real, nunca é lido.
export default mergeConfig(baseConfig, defineConfig({ envDir: "e2e/support", plugins: [firebaseEmulators()] }));
