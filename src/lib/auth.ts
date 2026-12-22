import {
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { adminEmail, auth } from "./firebase";

export type { User };

export const observeSession = (onChange: (user: User | null) => void) => onAuthStateChanged(auth, onChange);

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
