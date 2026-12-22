import { type SubmitEvent, useState } from "react";
import { isAdmin, logOut, recoverPassword, sendVerification, signIn } from "../../lib/auth";
import { signInErrorMessage } from "../../lib/authErrors";
import { adminEmail } from "../../lib/firebase";

// Vive acima do ecrã de início de sessão: o que foi escrito mantém-se depois de terminar a sessão.
export function useLogin(setMessage: (message: string) => void) {
  const [email, setEmail] = useState(adminEmail || "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleLogin(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const account = await signIn(email.trim(), password);
      await account.reload();
      if (!isAdmin(account)) {
        await logOut();
        setMessage("Esta conta não está autorizada para o painel.");
        return;
      }
      if (!account.emailVerified) {
        await sendVerification(account);
        setMessage("Enviámos um novo link de confirmação. Verifique a caixa de entrada e confirme o e-mail.");
      }
      setPassword("");
    } catch (error) {
      console.error("Admin sign-in failed", error);
      setMessage(signInErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  async function handlePasswordReset() {
    if (!email.trim()) {
      setMessage("Indique primeiro o seu e-mail.");
      return;
    }
    try {
      await recoverPassword(email.trim());
      setMessage("Se a conta existir, receberá um link para redefinir a palavra-passe.");
    } catch (error) {
      console.error("Password reset failed", error);
      setMessage("Não foi possível enviar o link de recuperação.");
    }
  }

  return { email, setEmail, password, setPassword, busy, handleLogin, handlePasswordReset };
}
