import React from "react";
import ArrowIcon from "./ArrowIcon.jsx";
import "./Hero.css";

function Hero() {
  return (
    <section className="hero" id="inicio">
      <div className="hero-photo" aria-hidden="true" />
      <div className="hero-shade" aria-hidden="true" />
      <span className="hero-photo-caption">IMAGEM ILUSTRATIVA</span>
      <div className="container hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">HP CONSTRUÇÕES <span>/</span> LIMPEZA E PREPARAÇÃO</p>
          <h1>
            O seu terreno
            <br />
            <span>pronto para avançar.</span>
          </h1>
          <p className="hero-description">
            Limpamos, nivelamos e removemos o que atrapalha para o seu projecto começar da melhor forma.
          </p>
          <div className="hero-actions">
            <a className="button" href="#contato">
              Solicitar orçamento <ArrowIcon />
            </a>
            <a className="hero-secondary" href="#terreno">
              Conhecer os serviços
              <span aria-hidden="true">↓</span>
            </a>
          </div>
        </div>
        <a className="hero-stamp" href="#orcamento" aria-label="Começar um pedido de orçamento">
          <span>COMECE AQUI</span>
          <strong>01</strong>
          <span>PEDIDO</span>
        </a>
      </div>
      <div className="hero-bottom">
        <span>O QUE PRECISA RESOLVER?</span>
        <nav className="hero-services" aria-label="Serviços em destaque">
          <a href="#terreno">Limpeza</a>
          <a href="#terreno">Nivelamento</a>
          <a href="#demolicoes">Demolição</a>
        </nav>
        <a href="#orcamento" aria-label="Veja o que ajuda no orçamento">↓</a>
      </div>
    </section>
  );
}

export default Hero;
