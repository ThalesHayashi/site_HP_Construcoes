import { serviceLabels, statusLabels } from "../../lib/quoteConstants";
import type { Quote } from "../../schemas/quote";

type Props = {
  quote: Quote;
  onStatusChange: (quote: Quote, status: string) => void;
  onRemove: (quote: Quote) => void;
};

function QuoteCard({ quote, onStatusChange, onRemove }: Props) {
  function remove() {
    if (!window.confirm(`Apagar o pedido de ${quote.name}? Esta ação não pode ser desfeita.`)) return;
    onRemove(quote);
  }

  // Com nome, o leitor de ecrã diz de que pedido são o "Estado" e o "Apagar pedido".
  return (
    <article className="admin-quote-card" id={`quote-${quote.id}`} aria-labelledby={`quote-${quote.id}-name`}>
      <div className="admin-quote-heading">
        <div>
          <h2 id={`quote-${quote.id}-name`} tabIndex={-1}>
            {quote.name}
          </h2>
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
          <select value={quote.status} onChange={(event) => onStatusChange(quote, event.target.value)}>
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
        <button type="button" onClick={remove}>
          Apagar pedido
        </button>
      </div>
    </article>
  );
}

export default QuoteCard;
