import { EXPIRED_LIMIT } from "../../lib/quotes";
import { expiredConfirmation, expiredNotice } from "./expiredText";

type Props = {
  ids: string[];
  countFailed: boolean;
  deleting: boolean;
  onDelete: (ids: string[]) => void;
};

function ExpiredNotice({ ids, countFailed, deleting, onDelete }: Props) {
  function confirmDelete() {
    if (deleting || !window.confirm(expiredConfirmation(ids.length))) return;
    onDelete(ids);
  }

  // A região fica sempre no DOM, para o aviso ser anunciado quando chega.
  return (
    <div aria-live="polite">
      {countFailed && (
        <p className="admin-message" role="status">
          Não foi possível verificar os prazos de conservação.
        </p>
      )}
      {!countFailed && ids.length > 0 && (
        <div className="admin-message admin-expired">
          <p role="status">{expiredNotice(ids.length, ids.length === EXPIRED_LIMIT)}</p>
          {/* aria-disabled em vez de disabled: um botão desativado perde o foco. */}
          <button type="button" aria-disabled={deleting} onClick={confirmDelete}>
            {deleting ? "A apagar..." : "Apagar expirados"}
          </button>
        </div>
      )}
    </div>
  );
}

export default ExpiredNotice;
