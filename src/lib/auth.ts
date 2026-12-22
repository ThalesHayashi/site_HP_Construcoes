import {
  onIdTokenChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { adminEmail, auth } from "./firebase";

export type { User };

// O token pode ser anterior à verificação do e-mail, e é ele que as regras leem.
async function hasStaleVerification(user: User): Promise<boolean> {
  if (!user.emailVerified) return false;
  try {
    return (await user.getIdTokenResult()).claims.email_verified !== true;
  } catch {
    return false;
  }
}

// onIdTokenChanged e não onAuthStateChanged: entrar de novo com a mesma conta não muda o uid, mas troca o utilizador.
export function observeSession(onChange: (user: User | null) => void) {
  const refreshed = new WeakSet<User>();
  let latest = 0;
  let active = true;
  const unsubscribe = onIdTokenChanged(auth, async (user) => {
    const turn = ++latest;
    if (user && !refreshed.has(user) && (await hasStaleVerification(user))) {
      // Uma só vez por utilizador: renovar o token volta a chamar este observador.
      refreshed.add(user);
      await user.getIdToken(true).catch((error) => console.error("Could not refresh the session token", error));
    }
    if (active && turn === latest) onChange(user);
  });
  return () => {
    active = false;
    unsubscribe();
  };
}

export async function signIn(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export const sendVerification = (user: User) => sendEmailVerification(user);

export const recoverPassword = (email: string) => sendPasswordResetEmail(auth, email);

export const logOut = () => signOut(auth);

// Só decide o que o painel mostra: quem protege os dados é isVerifiedAdmin() em firestore.rules.
// Não exige e-mail verificado, porque o início de sessão trata esse caso à parte (envia novo link).
export function isAdmin(user: Pick<User, "email"> | null): boolean {
  return Boolean(adminEmail) && user?.email?.toLowerCase() === adminEmail;
}
