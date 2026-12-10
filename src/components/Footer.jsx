import React from "react";
import "./Footer.css";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <a href="#inicio" aria-label="Voltar ao início">
          <img src="/hp-logo.png" alt="HP Construções" />
        </a>
        <span>Construções · Demolições · Limpeza de terrenos</span>
        <a className="back-top" href="#inicio">Voltar ao início ↑</a>
      </div>
    </footer>
  );
}

export default Footer;
