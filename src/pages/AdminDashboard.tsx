import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import AdminLogin from "../features/admin/AdminLogin";
import { useLogin } from "../features/admin/useLogin";
import { createAdminQueryClient, useQuotes } from "../features/admin/useQuotes";
import { useSession } from "../features/admin/useSession";
import { isAdmin, logOut } from "../lib/auth";
import { serviceLabels, statusLabels } from "../lib/quoteConstants";
import "./AdminDashboard.css";

function AdminPanel() {
  const user = useSession();
  const [message, setMessage] = useState("");
  const login = useLogin(setMessage);
  const authorized = Boolean(user?.emailVerified) && isAdmin(user);
  const { quotes, isLoading, updateStatus, removeQuote } = useQuotes({
    uid: user?.uid ?? "",
    enabled: authorized,
    onError: setMessage,
  });

  if (!user || !authorized) {
    return <AdminLogin {...login} message={message} />;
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
