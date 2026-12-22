import { Component, type ReactNode } from "react";
import "./AdminErrorBoundary.css";

type Props = { children: ReactNode };
type State = { failed: boolean };

// Estilo próprio: o CSS do painel vem no mesmo chunk, que pode ser justamente o que falhou.
class AdminErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  focusOnMount = (heading: HTMLHeadingElement | null) => {
    heading?.focus();
  };

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="admin-error">
        <div className="admin-error-card" role="alert">
          <p className="eyebrow">HP CONSTRUÇÕES / ADMINISTRAÇÃO</p>
          <h1 ref={this.focusOnMount} tabIndex={-1}>
            Não foi possível mostrar o painel
          </h1>
          <p>Verifique a ligação à internet e recarregue a página.</p>
          <div className="admin-error-actions">
            <button type="button" onClick={() => window.location.reload()}>
              Recarregar página
            </button>
            <a href="/">Voltar ao site</a>
          </div>
        </div>
      </main>
    );
  }
}

export default AdminErrorBoundary;
