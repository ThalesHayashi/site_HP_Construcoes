import type { useLogin } from "./useLogin";

type Props = ReturnType<typeof useLogin> & { message: string };

function AdminLogin({
  email,
  setEmail,
  password,
  setPassword,
  busy,
  handleLogin,
  handlePasswordReset,
  message,
}: Props) {
  return (
    <main className="admin-page">
      <div className="admin-card">
        <a className="admin-back-link" href="/">
          ← Voltar ao site
        </a>
        <p className="eyebrow">HP CONSTRUÇÕES / ADMINISTRAÇÃO</p>
        <h1>Painel de pedidos</h1>
        <p className="admin-intro">Entre com a conta autorizada para consultar pedidos de orçamento.</p>
        <form className="admin-login-form" onSubmit={handleLogin}>
          <label>
            E-mail
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Palavra-passe
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </label>
          <button type="submit" disabled={busy}>
            {busy ? "A validar..." : "Iniciar sessão"}
          </button>
        </form>
        <div className="admin-account-actions">
          <button type="button" onClick={handlePasswordReset}>
            Recuperar palavra-passe
          </button>
        </div>
        <div aria-live="polite">
          {message && (
            <p className="admin-message" role="status">
              {message}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

export default AdminLogin;
