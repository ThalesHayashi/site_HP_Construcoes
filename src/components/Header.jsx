import { useState } from "react";
import ArrowIcon from "./ArrowIcon.jsx";
import "./Header.css";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="#inicio" aria-label="HP Construções, início">
          <img src="/hp-logo.png" alt="HP Construções" />
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span />
          <span />
        </button>
        <nav
          id="main-navigation"
          className={menuOpen ? "main-nav nav-open" : "main-nav"}
          aria-label="Navegação principal"
        >
          <a href="#servicos" onClick={closeMenu}>
            Serviços
          </a>
          <a href="#terreno" onClick={closeMenu}>
            O terreno
          </a>
          <a href="#demolicoes" onClick={closeMenu}>
            Demolições
          </a>
          <a href="#duvidas" onClick={closeMenu}>
            Dúvidas
          </a>
          <a className="nav-cta" href="#contato" onClick={closeMenu}>
            Preparar pedido <ArrowIcon />
          </a>
        </nav>
      </div>
    </header>
  );
}

export default Header;
