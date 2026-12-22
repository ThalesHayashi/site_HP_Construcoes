import { expect, test } from "vitest";
import { signInErrorMessage } from "./authErrors";

test.each([
  "auth/wrong-password",
  "auth/invalid-credential",
  "auth/invalid-login-credentials",
  "auth/user-not-found",
  "auth/invalid-email",
])("%s não revela se a conta existe", (code) => {
  expect(signInErrorMessage({ code })).toBe("E-mail ou palavra-passe incorretos.");
});

test.each([
  ["auth/too-many-requests", "Demasiadas tentativas. Aguarde alguns minutos antes de tentar novamente."],
  ["auth/network-request-failed", "Sem ligação à rede. Verifique a Internet e tente novamente."],
  ["auth/internal-error", "Não foi possível iniciar sessão."],
])("traduz %s", (code, message) => {
  expect(signInErrorMessage({ code })).toBe(message);
});

test.each([new Error("Firebase: Error"), "texto", null, undefined])("sem código usa o texto genérico: %s", (error) => {
  expect(signInErrorMessage(error)).toBe("Não foi possível iniciar sessão.");
});
