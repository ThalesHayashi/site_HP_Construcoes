import React from "react";
import "./Services.css";

function Services() {
  return (
    <section className="ground-info" id="orcamento">
      <div className="container ground-inner">
        <div className="ground-copy">
          <p className="eyebrow">PRA COMEÇAR A CONVERSA</p>
          <h2>Mostra pra gente<br />como está o terreno.</h2>
          <p>
            Uma foto e uma ideia do que você precisa já ajudam a entender por onde começar.
          </p>
        </div>
        <div className="ground-note">
          <span className="note-heading">SE TIVER À MÃO, MANDE TAMBÉM</span>
          <ul>
            <li><span>01</span> Bairro ou cidade</li>
            <li><span>02</span> Tamanho aproximado</li>
            <li><span>03</span> O que pretende fazer no local</li>
          </ul>
          <p>Não precisa medir certinho. Uma estimativa já serve.</p>
        </div>
      </div>
    </section>
  );
}

export default Services;
