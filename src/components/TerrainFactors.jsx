import React from "react";
import "./TerrainFactors.css";

const factors = [
  {
    number: "01",
    title: "Tamanho",
    description: "Uma estimativa da área já ajuda a ter noção do terreno.",
  },
  {
    number: "02",
    title: "Vegetação",
    description: "Conte como está o mato: baixo, alto ou mais fechado.",
  },
  {
    number: "03",
    title: "Acesso",
    description: "Portão, rampa ou passagem estreita? Vale avisar.",
  },
];

function TerrainFactors() {
  return (
    <section className="terrain-factors" id="terreno">
      <div className="container">
        <div className="factors-heading">
          <div>
            <p className="eyebrow">CADA LOTE TEM SEU JEITO</p>
            <h2>O que tem aí<br />também conta.</h2>
          </div>
          <p>
            Tamanho, vegetação e acesso ajudam a entender o serviço antes de falar de orçamento.
          </p>
        </div>
        <div className="factor-list">
          {factors.map((factor) => (
            <article className="factor-item" key={factor.number}>
              <span className="factor-number">{factor.number}</span>
              <h3>{factor.title}</h3>
              <p>{factor.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default TerrainFactors;
