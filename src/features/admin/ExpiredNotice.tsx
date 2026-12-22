import { EXPIRED_LIMIT } from "../../lib/quotes";
import { expiredConfirmation, expiredNotice } from "./expiredText";

type Props = {
  ids: string[];
  countFailed: boolean;
  deleting: boolean;
  onDelete: (ids: string[]) => void;
};

function ExpiredNotice({ ids, countFailed, deleting, onDelete }: Props) {
  if (countFailed) {
    return (
      <p className="admin-message" role="status">
        Não foi possível verificar os prazos de conservação.
      </p>
    );
  }
  if (ids.length === 0) return null;

  function confirmDelete() {
    if (deleting || !window.confirm(expiredConfirmation(ids.length))) return;
    onDelete(ids);
  }

  return (
    <div className="admin-message admin-expired">
      <p role="status">{expiredNotice(ids.length, ids.length === EXPIRED_LIMIT)}</p>
      {/* aria-disabled em vez de disabled: um botão desativado perde o foco. */}
      <button type="button" aria-disabled={deleting} onClick={confirmDelete}>
        {deleting ? "A apagar..." : "Apagar expirados"}
      </button>
    </div>
  );
}

export default ExpiredNotice;
