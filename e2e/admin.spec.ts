import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { openDashboard, reloadDashboard, signIn } from "./support/dashboard";
import { createAccount, readQuotes, readSentEmails, seedQuote, setRules, verifyAccount } from "./support/emulator";
import { adminEmail } from "./support/env";
import { expect, test } from "./support/fixtures";

test.use({ timezoneId: "Europe/Lisbon" });

const emailBox = (page: Page) => page.getByRole("textbox", { name: "E-mail" });
const dashboard = (page: Page) => page.getByRole("heading", { name: "Pedidos de orçamento" });
const cards = (page: Page) => page.getByRole("article");
const card = (page: Page, name: string) => cards(page).filter({ has: page.getByRole("heading", { name }) });
const empty = (page: Page) => page.getByText("Ainda não há pedidos registados.");

/** Devolve os e-mails enviados a partir de agora: o emulador não apaga os de testes anteriores. */
async function trackEmails() {
  const before = (await readSentEmails()).length;
  return async () => (await readSentEmails()).slice(before);
}

const day = 24 * 60 * 60 * 1000;
const purge = (page: Page) => page.getByRole("button", { name: "Apagar expirados" });
const expiredNotice = (page: Page) => page.getByText("Há 2 pedidos com o prazo de conservação terminado.");
const storedNames = async () => (await readQuotes()).map((quote) => String(quote.name)).sort();

/** Dois expirados e um válido; o válido é o mais antigo, para ficar no fim da lista. */
async function seedExpired() {
  const expiresAt = new Date(Date.now() - day);
  await seedQuote({ name: "Expirado A", expiresAt });
  await seedQuote({ name: "Expirado B", expiresAt });
  await seedQuote({ name: "Válido", createdAt: new Date(Date.now() - day) });
}

const all = ["Expirado A", "Expirado B", "Válido"];

/** Utilizadores que o SDK guardou no navegador: é o que mantém a sessão. */
const persistedUsers = (page: Page) =>
  page.evaluate(async () => {
    const done = <T>(request: IDBRequest<T>) =>
      new Promise<T>((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
    const db = await done(indexedDB.open("firebaseLocalStorageDb"));
    const store = db.transaction("firebaseLocalStorage").objectStore("firebaseLocalStorage");
    const keys = await done(store.getAllKeys());
    db.close();
    return keys.filter((key) => String(key).startsWith("firebase:authUser:"));
  });

test.beforeEach(async ({ page }) => {
  await page.goto("/admin");
});

// O mesmo texto nos dois casos: não diz se a conta existe.
for (const [caseName, exists] of [
  ["palavra-passe errada", true],
  ["conta inexistente", false],
] as const) {
  test(`${caseName} não dá acesso e mostra a mensagem de credenciais`, async ({ page }) => {
    if (exists) await createAccount();
    await signIn(page, { email: adminEmail, password: randomUUID() });
    await expect(page.getByRole("status")).toHaveText("E-mail ou palavra-passe incorretos.");
    await expect(dashboard(page)).toHaveCount(0);
  });
}

test("uma conta que não é a do administrador é recusada e fica sem sessão", async ({ page }) => {
  await seedQuote();
  await signIn(page, await createAccount({ email: "outra@example.com" }));
  await expect(page.getByRole("status")).toHaveText("Esta conta não está autorizada para o painel.");
  await expect.poll(() => persistedUsers(page)).toEqual([]);
  await page.reload();
  await expect(page.getByRole("button", { name: "Iniciar sessão" })).toBeVisible();
  await expect(cards(page)).toHaveCount(0);
});

test("o ecrã de início de sessão não permite criar conta", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Iniciar sessão" })).toBeVisible();
  await expect(page.getByRole("button", { name: /criar conta/i })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /criar conta/i })).toHaveCount(0);
});

test("conta por verificar não vê pedidos e recebe novo e-mail de confirmação", async ({ page }) => {
  const newEmails = await trackEmails();
  await seedQuote();
  await signIn(page, await createAccount({ verified: false }));
  await expect(page.getByRole("status")).toHaveText(
    "Enviámos um novo link de confirmação. Verifique a caixa de entrada e confirme o e-mail.",
  );
  await expect(dashboard(page)).toHaveCount(0);
  await expect(cards(page)).toHaveCount(0);
  expect(await newEmails()).toEqual([{ email: adminEmail, requestType: "VERIFY_EMAIL" }]);
});

test("recuperar palavra-passe envia o e-mail e mostra a confirmação", async ({ page }) => {
  const newEmails = await trackEmails();
  await createAccount();
  await page.getByRole("button", { name: "Recuperar palavra-passe" }).click();
  await expect(page.getByRole("status")).toHaveText(
    "Se a conta existir, receberá um link para redefinir a palavra-passe.",
  );
  expect(await newEmails()).toEqual([{ email: adminEmail, requestType: "PASSWORD_RESET" }]);
});

test("recuperar palavra-passe sem e-mail pede o e-mail e não envia nada", async ({ page }) => {
  const newEmails = await trackEmails();
  await emailBox(page).fill("");
  await page.getByRole("button", { name: "Recuperar palavra-passe" }).click();
  await expect(page.getByRole("status")).toHaveText("Indique primeiro o seu e-mail.");
  expect(await newEmails()).toEqual([]);
});

test("lista os pedidos do mais recente para o mais antigo, com os dados do cartão", async ({ page }) => {
  await seedQuote({ name: "Antigo", createdAt: new Date("2026-01-10T09:00:00Z") });
  await seedQuote({
    clientType: "empresa",
    name: "Rui Costa",
    company: "Obras Lda",
    location: "Guimarães",
    phone: "912 345 678",
    email: "rui@example.com",
    serviceCode: "demolicao",
    plotSize: "500 m²",
    details: "Muro antigo.",
    createdAt: new Date("2026-03-15T10:30:00Z"),
  });
  await seedQuote({ name: "Intermédio", createdAt: new Date("2026-02-01T09:00:00Z") });
  await signIn(page, await createAccount());

  await expect(cards(page).getByRole("heading")).toHaveText(["Rui Costa", "Intermédio", "Antigo"]);
  const rui = card(page, "Rui Costa");
  await expect(rui.getByText("Obras Lda · Guimarães")).toBeVisible();
  await expect(rui.getByText("15/03/2026, 10:30:00")).toBeVisible();
  await expect(rui.getByRole("definition")).toHaveText([
    "Demolição",
    "912 345 678",
    "rui@example.com",
    "500 m²",
    "Muro antigo.",
  ]);
  await expect(rui.getByRole("combobox", { name: "Estado" })).toHaveValue("new");
  const old = card(page, "Antigo");
  await expect(old.getByText("Particular · Braga")).toBeVisible();
  await expect(old.getByText("Não indicada")).toBeVisible();
  await expect(old.getByText("Não indicados")).toBeVisible();

  // Comportamento atual, defeito conhecido: sem indicativo (351) o WhatsApp não encontra o número.
  const message = "Olá Rui Costa, recebemos o seu pedido de orçamento para Demolição.";
  await expect(rui.getByRole("link", { name: "Contactar por WhatsApp" })).toHaveAttribute(
    "href",
    `https://wa.me/912345678?text=${encodeURIComponent(message)}`,
  );
});

test("sem pedidos mostra o painel vazio; a sessão sobrevive ao reload e pode ser terminada", async ({ page }) => {
  await openDashboard(page);
  // Após o reload de openDashboard, com a leitura terminada: vazio e sem erro.
  await expect(dashboard(page)).toBeVisible();
  await expect(empty(page)).toBeVisible();
  await expect(page.getByRole("status")).toHaveCount(0);

  await page.getByRole("button", { name: "Terminar sessão" }).click();
  await expect(page.getByRole("button", { name: "Iniciar sessão" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Iniciar sessão" })).toBeVisible();
  await expect(dashboard(page)).toHaveCount(0);
});

test("mudar o estado fica guardado na base de dados", async ({ page }) => {
  await seedQuote();
  await openDashboard(page);
  const status = page.getByRole("combobox", { name: "Estado" });
  await status.selectOption({ label: "Contactado" });
  await expect.poll(async () => (await readQuotes())[0]?.status).toBe("contacted");
  expect((await readQuotes())[0]?.updatedAt).toBeInstanceOf(Date);
  await expect(status).toHaveValue("contacted");

  await reloadDashboard(page);
  await expect(status).toHaveValue("contacted");
});

// As regras do emulador passam a recusar escritas com o painel já aberto: a falha é determinística.
test.describe("escrita recusada", () => {
  const readOnly = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents { match /{document=**} { allow read: if true; } }
}`;

  test.afterEach(() => setRules());

  test("falha ao mudar o estado mostra o erro e mantém o estado anterior", async ({ page }) => {
    await seedQuote();
    await openDashboard(page);
    await setRules(readOnly);
    const status = page.getByRole("combobox", { name: "Estado" });
    await status.selectOption({ label: "Contactado" });
    await expect(page.getByRole("status")).toHaveText("Não foi possível atualizar o estado do pedido.");
    await expect(status).toHaveValue("new");
    expect(await readQuotes()).toMatchObject([{ status: "new" }]);
  });

  test("falha ao apagar mostra o erro e mantém o pedido", async ({ page }) => {
    await seedQuote({ name: "Ana" });
    await openDashboard(page);
    await setRules(readOnly);
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Apagar pedido" }).click();
    await expect(page.getByRole("status")).toHaveText("Não foi possível apagar o pedido.");
    await expect(card(page, "Ana")).toBeVisible();
    expect(await readQuotes()).toHaveLength(1);
  });

  test("falha ao apagar os expirados mostra o erro e mantém tudo", async ({ page }) => {
    await seedExpired();
    await openDashboard(page);
    await expect(expiredNotice(page)).toBeVisible();
    await setRules(readOnly);
    page.once("dialog", (dialog) => dialog.accept());
    await purge(page).click();
    await expect(page.getByText("Não foi possível apagar os pedidos expirados.")).toBeVisible();
    await expect(cards(page)).toHaveCount(3);
    await expect(expiredNotice(page)).toBeVisible();
    expect(await storedNames()).toEqual(all);
  });

  // A contagem pede até 500 documentos e a lista 101: esta regra só recusa a primeira.
  test("falha ao contar os expirados avisa e não esconde a lista", async ({ page }) => {
    await seedExpired();
    await setRules(`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents { match /{document=**} { allow list: if request.query.limit <= 101; } }
}`);
    await openDashboard(page);
    await expect(page.getByText("Não foi possível verificar os prazos de conservação.")).toBeVisible();
    await expect(cards(page)).toHaveCount(3);
    await expect(purge(page)).toHaveCount(0);
  });
});

test("apagar pede confirmação: recusada mantém, aceite remove da base de dados", async ({ page }) => {
  await seedQuote({ name: "Ana" });
  await openDashboard(page);
  const remove = page.getByRole("button", { name: "Apagar pedido" });

  let refused = false;
  page.once("dialog", async (dialog) => {
    await dialog.dismiss();
    refused = true;
  });
  await remove.click();
  await expect.poll(() => refused).toBe(true);
  // O Firestore envia as escritas por ordem: quando esta chegar, um apagar indevido já teria chegado.
  // Recarregar logo a seguir podia cancelá-lo a meio e o teste passaria à mesma.
  await page.getByRole("combobox", { name: "Estado" }).selectOption({ label: "Contactado" });
  await expect.poll(async () => (await readQuotes())[0]?.status).toBe("contacted");
  await reloadDashboard(page);
  await expect(card(page, "Ana")).toBeVisible();
  expect(await readQuotes()).toHaveLength(1);

  let question = "";
  page.once("dialog", (dialog) => {
    question = dialog.message();
    return dialog.accept();
  });
  await remove.click();
  await expect(empty(page)).toBeVisible();
  expect(question).toBe("Apagar o pedido de Ana? Esta ação não pode ser desfeita.");
  await expect.poll(readQuotes).toEqual([]);
});

test("abrir o painel avisa dos expirados e não apaga nada", async ({ page }) => {
  await seedExpired();
  await openDashboard(page);
  await expect(expiredNotice(page)).toBeVisible();
  await expect(purge(page)).toBeVisible();
  await expect(cards(page)).toHaveCount(3);
  expect(await storedNames()).toEqual(all);
});

test("recusar a confirmação não apaga os expirados", async ({ page }) => {
  await seedExpired();
  await openDashboard(page);

  let question = "";
  page.once("dialog", async (dialog) => {
    await dialog.dismiss();
    question = dialog.message();
  });
  await purge(page).click();
  await expect
    .poll(() => question)
    .toBe("Apagar 2 pedidos com o prazo de conservação terminado? Esta ação não pode ser desfeita.");
  // O Firestore envia as escritas por ordem: quando esta chegar, um apagar indevido já teria chegado.
  await card(page, "Válido").getByRole("combobox", { name: "Estado" }).selectOption({ label: "Contactado" });
  await expect.poll(async () => (await readQuotes()).some((quote) => quote.status === "contacted")).toBe(true);
  expect(await storedNames()).toEqual(all);

  await reloadDashboard(page);
  await expect(cards(page)).toHaveCount(3);
  await expect(expiredNotice(page)).toBeVisible();
});

test("confirmar apaga só os expirados e o aviso desaparece", async ({ page }) => {
  await seedExpired();
  await openDashboard(page);
  page.once("dialog", (dialog) => dialog.accept());
  await purge(page).click();

  await expect(cards(page).getByRole("heading")).toHaveText(["Válido"]);
  await expect(purge(page)).toHaveCount(0);
  await expect(expiredNotice(page)).toHaveCount(0);
  await expect.poll(storedNames).toEqual(["Válido"]);
});

const loadMore = (page: Page) => page.getByRole("button", { name: "Carregar mais pedidos" });

/** "Pedido 0" é o mais antigo, por isso o último da lista. */
async function seedMany(total: number) {
  const start = Date.parse("2026-01-01T00:00:00Z");
  await Promise.all(
    Array.from({ length: total }, (_, index) =>
      seedQuote({ name: `Pedido ${index}`, createdAt: new Date(start + index * 60_000) }),
    ),
  );
}

const oldest = (page: Page) =>
  cards(page).filter({ has: page.getByRole("heading", { name: "Pedido 0", exact: true }) });

test("com 101 pedidos mostra 100 e carrega o resto a pedido", async ({ page }) => {
  await seedMany(101);
  await openDashboard(page);
  await expect(cards(page)).toHaveCount(100);
  await expect(oldest(page)).toHaveCount(0);

  await loadMore(page).click();
  await expect(cards(page)).toHaveCount(101);
  await expect(oldest(page)).toBeVisible();
  await expect(loadMore(page)).toHaveCount(0);
});

test("com exatamente 100 pedidos não há mais nada para carregar", async ({ page }) => {
  await seedMany(100);
  await openDashboard(page);
  await expect(cards(page)).toHaveCount(100);
  await expect(loadMore(page)).toHaveCount(0);
});

test("um pedido da segunda página muda de estado e pode ser apagado", async ({ page }) => {
  const stored = async () => (await readQuotes()).find((quote) => quote.name === "Pedido 0");
  await seedMany(101);
  await openDashboard(page);
  await loadMore(page).click();

  const status = oldest(page).getByRole("combobox", { name: "Estado" });
  await status.selectOption({ label: "Contactado" });
  await expect.poll(async () => (await stored())?.status).toBe("contacted");
  await expect(status).toHaveValue("contacted");
  await expect(cards(page)).toHaveCount(101);

  page.once("dialog", (dialog) => dialog.accept());
  await oldest(page).getByRole("button", { name: "Apagar pedido" }).click();
  await expect(cards(page)).toHaveCount(100);
  await expect(oldest(page)).toHaveCount(0);
  await expect.poll(stored).toBeUndefined();
});

test("sem rede, carregar mais mostra o erro e não dá a lista por completa", async ({ page, context }) => {
  await seedMany(101);
  await openDashboard(page);
  await expect(cards(page)).toHaveCount(100);

  await context.setOffline(true);
  await loadMore(page).click();
  await expect(page.getByText("Não foi possível carregar mais pedidos.")).toBeVisible({ timeout: 20_000 });
  await expect(cards(page)).toHaveCount(100);
  await expect(loadMore(page)).toBeVisible();

  await context.setOffline(false);
  await loadMore(page).click();
  await expect(cards(page)).toHaveCount(101, { timeout: 20_000 });
  await expect(loadMore(page)).toHaveCount(0);
});

/** Uma conta por verificar entra, recebe o novo link e confirma o e-mail noutro lado. */
async function verifyAfterSignIn(page: Page) {
  await seedQuote({ name: "Escondido" });
  const account = await createAccount({ verified: false });
  await signIn(page, account);
  await expect(page.getByRole("status")).toContainText("Enviámos um novo link");
  await verifyAccount(account.localId);
  return account;
}

test("verificar o e-mail e entrar de novo na mesma aba abre o painel com os pedidos", async ({ page }) => {
  const account = await verifyAfterSignIn(page);
  await signIn(page, account);
  await expect(dashboard(page)).toBeVisible();
  await expect(card(page, "Escondido")).toBeVisible();
});

test("verificar o e-mail e recarregar a página abre o painel com os pedidos", async ({ page }) => {
  await verifyAfterSignIn(page);
  await page.reload();
  await expect(card(page, "Escondido")).toBeVisible();
  await expect(page.getByRole("status")).toHaveCount(0);
});

test("recarregar com sessão válida não mostra o início de sessão pelo meio", async ({ page }) => {
  await seedQuote({ name: "Ana" });
  await openDashboard(page);
  // Regista se o botão chegou a existir, mesmo que por um só instante.
  await page.addInitScript(() => {
    new MutationObserver((records) => {
      const added = records.flatMap((record) => [...record.addedNodes]);
      if (added.some((node) => node.textContent?.includes("Iniciar sessão"))) {
        document.documentElement.dataset.login = "shown";
      }
    }).observe(document, { childList: true, subtree: true });
  });
  await page.reload();
  await expect(card(page, "Ana")).toBeVisible();
  await expect(page.locator("html")).not.toHaveAttribute("data-login");

  // Controlo: o registo funciona quando o início de sessão aparece mesmo.
  await page.getByRole("button", { name: "Terminar sessão" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-login", "shown");
});
