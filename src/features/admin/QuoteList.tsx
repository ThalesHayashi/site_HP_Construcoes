import { logOut, type User } from "../../lib/auth";
import QuoteCard from "./QuoteCard";
import { useQuotes } from "./useQuotes";

type Props = {
  user: User;
  message: string;
  onError: (message: string) => void;
};

function QuoteList({ user, message, onError }: Props) {
  const { quotes, isLoading, updateStatus, removeQuote } = useQuotes(user.uid, onError);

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
            <QuoteCard key={quote.id} quote={quote} onStatusChange={updateStatus} onRemove={removeQuote} />
          ))}
        </div>
      </div>
    </main>
  );
}

export default QuoteList;
