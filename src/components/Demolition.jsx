import React from "react";
import ArrowIcon from "./ArrowIcon.jsx";
import "./Demolition.css";

function Demolition() {
  return (
    <section className="demolition" id="demolicoes">
      <div className="container demolition-inner">
        <div className="demolition-copy">
          <p className="eyebrow">MAIS UM SERVIÇO HP</p>
          <h2>Para abrir espaço,<br />a HP resolve.</h2>
          <p>
            Demolição, remoção de entulho e preparação do terreno para a próxima etapa.
          </p>
          <a className="demolition-link" href="#contato">
            Preparar pedido para demolição <ArrowIcon />
          </a>
        </div>
        <div className="demolition-mark" aria-hidden="true">
          <span>HP / 02</span>
          <strong>DEMOLIÇÃO</strong>
        </div>
      </div>
    </section>
  );
}

export default Demolition;
