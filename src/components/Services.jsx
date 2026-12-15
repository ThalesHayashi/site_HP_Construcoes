import React from "react";
import "./Services.css";

function Services() {
  return (
    <section className="ground-info" id="orcamento">
      <div className="container ground-inner">
        <div className="ground-copy">
          <p className="eyebrow">COMO COMEÇAR</p>
          <h2>Todo o projecto começa<br />com uma boa fotografia.</h2>
          <p>
            Uma fotografia atual do terreno ajuda a HP a perceber o local e a indicar a solução adequada.
          </p>
        </div>
        <div className="ground-note">
          <span className="note-heading">SE TIVER À MÃO, ENVIE TAMBÉM</span>
          <ul>
            <li><span>01</span> Localidade ou concelho</li>
            <li><span>02</span> Tamanho aproximado</li>
            <li><span>03</span> O que pretende realizar no local</li>
          </ul>
          <p>Não precisa indicar a medida exacta. Uma estimativa é suficiente.</p>
        </div>
      </div>
    </section>
  );
}

export default Services;
