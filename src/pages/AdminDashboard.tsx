import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { type SubmitEvent, useEffect, useState } from "react";
import { createAdminQueryClient, quoteKeys, useQuotes } from "../features/admin/useQuotes";
import { isAdmin, logOut, observeSession, recoverPassword, sendVerification, signIn, type User } from "../lib/auth";
import { adminEmail } from "../lib/firebase";
import { serviceLabels, statusLabels } from "../lib/quoteConstants";
import "./AdminDashboard.css";

function AdminPanel() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState(adminEmail || "");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const authorized = Boolean(user?.emailVerified) && isAdmin(user);
  const { quotes, isLoading, updateStatus, removeQuote } = useQuotes({
    uid: user?.uid ?? "",
    enabled: authorized,
    onError: setMessage,
  });

  useEffect(
    () =>
      observeSession((next) => {
        // Outra sessão: nada do que foi lido com a anterior fica em memória.
        queryClient.removeQueries({ queryKey: quoteKeys.all });
        setUser(next);
      }),
    [queryClient],
  );

  async function handleLogin(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const account = await signIn(email.trim(), password);
      await account.reload();
      if (!isAdmin(account)) {
        await logOut();
        throw new Error("Esta conta não está autorizada para o painel.");
      }
      if (!account.emailVerified) {
        await sendVerification(account);
        setMessage("Enviámos um novo link de confirmação. Verifique a caixa de entrada e confirme o e-mail.");
      }
      setPassword("");
    } catch (error) {
      console.error("Admin sign-in failed", error);
      setMessage((error instanceof Error && error.message) || "Não foi possível iniciar sessão.");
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

  if (!user || !authorized) {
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
          {message && (
            <p className="admin-message" role="status">
              {message}
            </p>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <div className="admin-dashboard">
        <header className="admin-dashboard-header">
          <div>
            <p className="eyebrow">HP CONSTRUÇÕES / ADMINISTRAÇÃO</p>
            <h1>Pedidos de orçamento</h1>
            <p>{user.email}</p>
          </div>
          <div className="admin-header-actions">
            <a href="/">Voltar ao site</a>
            <button type="button" onClick={() => logOut()}>
              Terminar sessão
            </button>
          </div>
        </header>
        {message && (
          <p className="admin-message" role="status">
            {message}
          </p>
        )}
        {isLoading && <p role="status">A carregar pedidos...</p>}
        {!isLoading && quotes.length === 0 && <p className="admin-empty">Ainda não há pedidos registados.</p>}
        <div className="admin-quote-list">
          {quotes.map((quote) => (
            <article className="admin-quote-card" key={quote.id}>
              <div className="admin-quote-heading">
                <div>
                  <h2>{quote.name}</h2>
                  <p>
                    {quote.clientType === "empresa" ? quote.company : "Particular"} · {quote.location}
                  </p>
                </div>
                <time>{quote.createdAt?.toDate?.().toLocaleString("pt-PT") || "Data indisponível"}</time>
              </div>
              <dl className="admin-quote-details">
                <div>
                  <dt>Serviço</dt>
                  <dd>{serviceLabels[quote.serviceCode] || quote.serviceCode}</dd>
                </div>
                <div>
                  <dt>Telefone</dt>
                  <dd>{quote.phone}</dd>
                </div>
                <div>
                  <dt>E-mail</dt>
                  <dd>{quote.email}</dd>
                </div>
                <div>
                  <dt>Área</dt>
                  <dd>{quote.plotSize || "Não indicada"}</dd>
                </div>
                <div className="admin-details-wide">
                  <dt>Detalhes</dt>
                  <dd>{quote.details || "Não indicados"}</dd>
                </div>
              </dl>
              <div className="admin-quote-actions">
                <label>
                  Estado
                  <select value={quote.status} onChange={(event) => updateStatus(quote, event.target.value)}>
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <option value={value} key={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <a
                  href={`https://wa.me/${quote.phone.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá ${quote.name}, recebemos o seu pedido de orçamento para ${serviceLabels[quote.serviceCode] || quote.serviceCode}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Contactar por WhatsApp
                </a>
                <button type="button" onClick={() => removeQuote(quote)}>
                  Apagar pedido
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

// O fornecedor fica aqui para o TanStack Query ir só no chunk do painel.
function AdminDashboard() {
  const [queryClient] = useState(createAdminQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <AdminPanel />
    </QueryClientProvider>
  );
}

export default AdminDashboard;
