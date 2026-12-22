// Um só texto para tudo o que é credencial errada: não diz se a conta existe.
const wrongCredentials = "E-mail ou palavra-passe incorretos.";

const messages: Record<string, string> = {
  "auth/wrong-password": wrongCredentials,
  "auth/invalid-credential": wrongCredentials,
  "auth/invalid-login-credentials": wrongCredentials,
  "auth/user-not-found": wrongCredentials,
  "auth/invalid-email": wrongCredentials,
  "auth/too-many-requests": "Demasiadas tentativas. Aguarde alguns minutos antes de tentar novamente.",
  "auth/network-request-failed": "Sem ligação à rede. Verifique a Internet e tente novamente.",
};

export function signInErrorMessage(error: unknown): string {
  const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : "";
  return messages[code] ?? "Não foi possível iniciar sessão.";
}
