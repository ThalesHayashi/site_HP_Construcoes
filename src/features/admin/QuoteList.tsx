import { useRef } from "react";
import { logOut, type User } from "../../lib/auth";
import type { Quote } from "../../schemas/quote";
import ExpiredNotice from "./ExpiredNotice";
import QuoteCard from "./QuoteCard";
import { useExpiredQuotes } from "./useExpiredQuotes";
import { useQuotes } from "./useQuotes";
import { useReturnFocus } from "./useReturnFocus";

type Props = {
  user: User;
  message: string;
  onError: (message: string) => void;
};

function QuoteList({ user, message, onError }: Props) {
  const { quotes, isLoading, hasMore, isLoadingMore, isFetching, loadMore, updateStatus, removeQuote, discard } =
    useQuotes(user.uid, onError);
  const expired = useExpiredQuotes(user.uid, onError, discard);
  const returnFocus = useReturnFocus();
  const heading = useRef<HTMLHeadingElement>(null);
  const cards = useRef<HTMLDivElement>(null);

  // Se o botão desaparecer (última página), o foco passa ao primeiro pedido novo.
  function showMore() {
    const count = quotes.length;
    returnFocus(() => cards.current?.children[count]?.querySelector("h2") ?? undefined);
    loadMore();
  }

  // Depois de apagar, o foco passa ao pedido vizinho ou, se não houver, ao título.
  function remove(quote: Quote) {
    const card = document.getElementById(`quote-${quote.id}`);
    const neighbour = card?.nextElementSibling ?? card?.previousElementSibling;
    returnFocus(() => {
      if (card?.isConnected) return undefined;
      return neighbour?.isConnected ? neighbour.querySelector("h2") : heading.current;
    });
    removeQuote(quote);
  }

  function removeExpired(ids: string[]) {
    const button = document.activeElement;
    returnFocus(() => (button?.isConnected ? undefined : heading.current));
    expired.deleteExpired(ids);
  }

  return (
    <main className="admin-page">
      <div className="admin-dashboard">
        <header className="admin-dashboard-header">
          <div>
            <p className="eyebrow">HP CONSTRUÇÕES / ADMINISTRAÇÃO</p>
            <h1 ref={heading} tabIndex={-1}>
              Pedidos de orçamento
            </h1>
            <p>{user.email}</p>
          </div>
          <div className="admin-header-actions">
            <a href="/">Voltar ao site</a>
            <button type="button" onClick={() => logOut()}>
              Terminar sessão
            </button>
          </div>
        </header>
        <div aria-live="polite">
          {message && (
            <p className="admin-message" role="status">
              {message}
            </p>
          )}
        </div>
        <ExpiredNotice
          ids={expired.ids}
          countFailed={expired.countFailed}
          deleting={expired.deleting}
          onDelete={removeExpired}
        />
        <div aria-live="polite">
          {isLoading && <p role="status">A carregar pedidos...</p>}
          {!isLoading && !hasMore && quotes.length === 0 && (
            <p className="admin-empty">Ainda não há pedidos registados.</p>
          )}
        </div>
        <div className="admin-quote-list" ref={cards}>
          {quotes.map((quote) => (
            <QuoteCard key={quote.id} quote={quote} onStatusChange={updateStatus} onRemove={remove} />
          ))}
        </div>
        {hasMore && (
          <div className="admin-load-more">
            <button type="button" aria-disabled={isFetching} onClick={showMore}>
              {isLoadingMore ? "A carregar mais pedidos..." : "Carregar mais pedidos"}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default QuoteList;
