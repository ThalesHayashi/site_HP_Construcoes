import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { adminEmail, authEmulator, firestoreEmulator, projectId } from "./env";

// Acesso direto aos emuladores por REST. "Bearer owner" contorna as regras, só no emulador.
const owner = { Authorization: "Bearer owner", "Content-Type": "application/json" };
const authUrl = `http://${authEmulator.host}:${authEmulator.port}`;
const firestoreUrl = `http://${firestoreEmulator.host}:${firestoreEmulator.port}`;
const database = `projects/${projectId}/databases/(default)/documents`;

async function request(url: string, init: RequestInit = {}): Promise<unknown> {
  const response = await fetch(url, { headers: owner, ...init });
  if (!response.ok) throw new Error(`Emulador: ${response.status} em ${url}: ${await response.text()}`);
  return response.json();
}

export async function clearEmulators(): Promise<void> {
  await request(`${firestoreUrl}/emulator/v1/${database}`, { method: "DELETE" });
  await request(`${authUrl}/emulator/v1/projects/${projectId}/accounts`, { method: "DELETE" });
}

export interface Quote {
  clientType: "particular" | "empresa";
  name: string;
  company: string;
  phone: string;
  email: string;
  location: string;
  serviceCode: string;
  plotSize: string;
  details: string;
  privacyNoticeVersion: string;
  privacyNoticeAccepted: boolean;
  status: "new" | "contacted" | "closed";
  createdAt: Date;
  expiresAt: Date;
}

type FirestoreValue = { stringValue: string } | { booleanValue: boolean } | { timestampValue: string };

function encode(value: string | boolean | Date): FirestoreValue {
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  return typeof value === "boolean" ? { booleanValue: value } : { stringValue: value };
}

function decode(value: FirestoreValue): string | boolean | Date {
  if ("timestampValue" in value) return new Date(value.timestampValue);
  return "booleanValue" in value ? value.booleanValue : value.stringValue;
}

/** Cria um pedido sem passar pelas regras e devolve o id. */
export async function seedQuote(overrides: Partial<Quote> = {}): Promise<string> {
  const now = Date.now();
  const quote: Quote = {
    clientType: "particular",
    name: "Cliente de Teste",
    company: "",
    phone: "912 345 678",
    email: "cliente@example.com",
    location: "Braga",
    serviceCode: "limpeza-terreno",
    plotSize: "",
    details: "",
    privacyNoticeVersion: "2026-12-21",
    privacyNoticeAccepted: true,
    status: "new",
    createdAt: new Date(now),
    expiresAt: new Date(now + 730 * 24 * 60 * 60 * 1000),
    ...overrides,
  };
  const id = randomUUID();
  const fields = Object.fromEntries(Object.entries(quote).map(([key, value]) => [key, encode(value)]));
  await request(`${firestoreUrl}/v1/${database}/quoteRequests?documentId=${id}`, {
    method: "POST",
    body: JSON.stringify({ fields }),
  });
  return id;
}

/** Troca as regras no emulador; sem argumento, repõe firestore.rules. */
export async function setRules(content = readFileSync("firestore.rules", "utf8")): Promise<void> {
  await request(`${firestoreUrl}/emulator/v1/projects/${projectId}:securityRules`, {
    method: "PUT",
    body: JSON.stringify({ rules: { files: [{ name: "firestore.rules", content }] } }),
  });
}

/** Todos os pedidos guardados. Devolve campos crus (sem assumir o formato) para o teste os conferir. */
export async function readQuotes(): Promise<Record<string, string | boolean | Date>[]> {
  const body = (await request(`${firestoreUrl}/v1/${database}/quoteRequests?pageSize=300`)) as {
    documents?: { fields: Record<string, FirestoreValue> }[];
  };
  return (body.documents ?? []).map(({ fields }) =>
    Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decode(value)])),
  );
}

const identity = `${authUrl}/identitytoolkit.googleapis.com/v1`;

export interface Account {
  localId: string;
  email: string;
  emailVerified?: boolean;
}

export async function readAccounts(): Promise<Account[]> {
  const body = (await request(`${identity}/projects/${projectId}/accounts:query`, {
    method: "POST",
    body: "{}",
  })) as { userInfo?: Account[] };
  return body.userInfo ?? [];
}

/** E-mails que o emulador "enviou" (VERIFY_EMAIL, PASSWORD_RESET). */
export async function readSentEmails(): Promise<{ email: string; requestType: string }[]> {
  const body = (await request(`${authUrl}/emulator/v1/projects/${projectId}/oobCodes`)) as {
    oobCodes?: { email: string; requestType: string }[];
  };
  return (body.oobCodes ?? []).map(({ email, requestType }) => ({ email, requestType }));
}

export async function verifyAccount(localId: string): Promise<void> {
  await request(`${identity}/projects/${projectId}/accounts:update`, {
    method: "POST",
    body: JSON.stringify({ localId, emailVerified: true }),
  });
}

/** Cria uma conta no emulador e devolve as credenciais, com palavra-passe gerada em cada execução. */
export async function createAccount({ email = adminEmail, verified = true } = {}) {
  const password = randomUUID();
  const { localId } = (await request(`${identity}/accounts:signUp?key=test-api-key`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })) as { localId: string };
  if (verified) await verifyAccount(localId);
  return { email, password, localId };
}
