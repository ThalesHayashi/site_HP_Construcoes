import { expect, test } from "vitest";
import { isAdmin } from "./auth";

// O e-mail de administrador dos testes vem de VITE_ADMIN_EMAIL em vite.config.ts.
test.each([
  ["o administrador", { email: "admin@example.com" }, true],
  ["o administrador com maiúsculas", { email: "Admin@Example.com" }, true],
  ["outra conta", { email: "x@example.com" }, false],
  ["uma conta sem e-mail", { email: null }, false],
  ["sem sessão", null, false],
])("reconhece %s", (_, user, expected) => {
  expect(isAdmin(user)).toBe(expected);
});
