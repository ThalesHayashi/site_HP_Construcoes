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
          <p className="eyebrow">HP CONSTRUÇÕES <span>/</span> LIMPEZA DE TERRENO</p>
          <h1>
            O mato
            <br />
            <span>tomou conta?</span>
          </h1>
          <p className="hero-description">
            A HP limpa seu terreno para você colocar o lote em ordem ou seguir com a obra.
          </p>
          <a className="button" href="#contato">
            Quero um orçamento <ArrowIcon />
          </a>
        </div>
        <div className="hero-stamp" aria-hidden="true">
          <span>TERRENO</span>
          <strong>01</strong>
          <span>LIMPEZA</span>
        </div>
      </div>
      <div className="hero-bottom">
        <span>UM BOM COMEÇO É MOSTRAR COMO ESTÁ O LOCAL</span>
        <a href="#orcamento" aria-label="Veja o que ajuda no orçamento">↓</a>
      </div>
    </section>
  );
}

export default Hero;
