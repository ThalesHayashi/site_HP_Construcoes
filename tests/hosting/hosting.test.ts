import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

// O emulador só aproxima a produção: não tem CDN nem o Cache-Control por omissão do Hosting.
const { emulators } = JSON.parse(readFileSync("firebase.json", "utf8")) as {
  emulators: { hosting: { host: string; port: number } };
};
const url = `http://${emulators.hosting.host}:${emulators.hosting.port}`;
const get = (path: string) => fetch(`${url}${path}`, { redirect: "manual" });

const asset = readdirSync("dist/assets").find((file) => file.endsWith(".js"));
const oneYear = "public,max-age=31536000,immutable";

test.each(["/", "/admin", "/privacidade", "/rota/desconhecida"])("serve %s sem guardar em cache", async (path) => {
  const response = await get(path);
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("text/html");
  expect(response.headers.get("cache-control")).toBe("no-cache");
});

test("guarda por um ano um ficheiro de /assets", async () => {
  const response = await get(`/assets/${asset}`);
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toContain("javascript");
  expect(response.headers.get("cache-control")).toBe(oneYear);
});

// O 404 leva o mesmo Cache-Control: o Hosting escolhe os cabeçalhos pelo caminho e não pelo estado.
test.each(["/assets/nao-existe.js", "/assets/nao-existe.css"])("responde 404 em %s", async (path) => {
  expect((await get(path)).status).toBe(404);
});

test.each(["/hp-logo.webp", "/favicon.svg", "/robots.txt"])("guarda %s por uma hora", async (path) => {
  const response = await get(path);
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("public,max-age=3600");
});

describe("cabeçalhos de segurança", () => {
  test.each(["/", `/assets/${asset}`, "/hp-logo.webp", "/assets/nao-existe.js"])("acompanham %s", async (path) => {
    const { headers } = await get(path);
    expect(headers.get("x-content-type-options")).toBe("nosniff");
    expect(headers.get("referrer-policy")).toBe("strict-origin-when-cross-origin");
    expect(headers.get("x-frame-options")).toBe("DENY");
  });
});
