import { readFileSync } from "node:fs";

// Partilhado por vite.e2e.config.ts, playwright.config.ts e os helpers: portas e e-mail têm uma só fonte.
const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");

const { emulators } = JSON.parse(read("firebase.json")) as {
  emulators: Record<"auth" | "firestore", { host: string; port: number }>;
};

const email = read("firestore.rules").match(/request\.auth\.token\.email == '([^']+)'/)?.[1];
if (!email) throw new Error("E-mail de administrador não encontrado em firestore.rules");

export const projectId = "demo-hp-construcoes";
export const adminEmail = email;
export const authEmulator = emulators.auth;
export const firestoreEmulator = emulators.firestore;
