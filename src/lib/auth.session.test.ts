import { onIdTokenChanged } from "firebase/auth";
import { beforeEach, expect, test, vi } from "vitest";
import { observeSession, type User } from "./auth";

vi.mock("./firebase", () => ({ auth: {}, adminEmail: "admin@example.com" }));
vi.mock("firebase/auth", () => ({ onIdTokenChanged: vi.fn(() => () => {}) }));

let notify: (user: User | null) => Promise<void>;

beforeEach(() => {
  vi.mocked(onIdTokenChanged).mockImplementation((_auth, listener) => {
    notify = listener as typeof notify;
    return () => {};
  });
});

const account = (claim: boolean, renew = vi.fn(async () => "token")) =>
  ({
    emailVerified: true,
    getIdTokenResult: async () => ({ claims: { email_verified: claim } }),
    getIdToken: renew,
  }) as unknown as User;

test("um token desatualizado é renovado uma só vez", async () => {
  const onChange = vi.fn();
  // Renovar volta a notificar; a claim continua antiga para provar que não entra em ciclo.
  const renew = vi.fn(async () => {
    void notify(user);
    return "token";
  });
  const user = account(false, renew);
  observeSession(onChange);

  await notify(user);

  expect(renew).toHaveBeenCalledExactlyOnceWith(true);
  expect(onChange).toHaveBeenCalledExactlyOnceWith(user);
});

test("um token atual não é renovado", async () => {
  const onChange = vi.fn();
  const user = account(true);
  observeSession(onChange);

  await notify(user);

  expect(user.getIdToken).not.toHaveBeenCalled();
  expect(onChange).toHaveBeenCalledExactlyOnceWith(user);
});

test("terminar a sessão durante a renovação acaba sem sessão", async () => {
  const onChange = vi.fn();
  let finish: (token: string) => void = () => {};
  const renew = vi.fn(
    () =>
      new Promise<string>((resolve) => {
        finish = resolve;
      }),
  );
  observeSession(onChange);

  const renewing = notify(account(false, renew));
  await vi.waitFor(() => expect(renew).toHaveBeenCalled());
  await notify(null);
  finish("token");
  await renewing;

  expect(onChange).toHaveBeenCalledExactlyOnceWith(null);
});

test("se a renovação falhar, a sessão é notificada na mesma", async () => {
  vi.spyOn(console, "error").mockImplementationOnce(() => {});
  const onChange = vi.fn();
  const user = account(
    false,
    vi.fn(async () => {
      throw new Error("offline");
    }),
  );
  observeSession(onChange);

  await notify(user);

  expect(onChange).toHaveBeenCalledExactlyOnceWith(user);
});
