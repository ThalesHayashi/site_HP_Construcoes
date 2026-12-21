import "./TerrainFactors.css";

const factors = [
  {
    number: "01",
    title: "Tamanho",
    description: "A área aproximada ajuda a estimar a equipa, o prazo e os equipamentos necessários.",
  },
  {
    number: "02",
    title: "Vegetação",
    description: "Vegetação baixa, árvores ou mato denso: indique-nos o que precisa ser removido.",
  },
  {
    number: "03",
    title: "Acesso",
    description: "A entrada, o espaço de manobra e eventuais limitações ajudam no planeamento.",
  },
];

function TerrainFactors() {
  return (
    <section className="terrain-factors" id="terreno">
      <div className="container">
        <div className="factors-heading">
          <div>
            <p className="eyebrow">CADA TERRENO TEM AS SUAS PARTICULARIDADES</p>
            <h2>
              As características
              <br />
              do terreno contam.
            </h2>
          </div>
          <p>O tamanho, a vegetação e o acesso ajudam a perceber o serviço antes de avançar com o orçamento.</p>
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
