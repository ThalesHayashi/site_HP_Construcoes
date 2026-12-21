import "./Services.css";

const services = [
  {
    id: "limpeza",
    number: "01",
    title: "Limpeza de terrenos",
    description: "Remoção de vegetação e limpeza da área para libertar o espaço.",
  },
  {
    id: "pedras",
    number: "02",
    title: "Remoção de pedras",
    description: "Retirada de pedras para facilitar a utilização e a preparação do terreno.",
  },
  {
    id: "nivelamento",
    number: "03",
    title: "Nivelamento",
    description: "Regularização do terreno para a etapa seguinte do seu projeto.",
  },
  {
    id: "preparacao",
    number: "04",
    title: "Preparação para construção",
    description: "Preparação do espaço antes do início da construção.",
  },
  {
    id: "demolicao",
    number: "05",
    title: "Demolições",
    description: "Demolição e remoção de entulho para libertar espaço.",
    href: "#demolicoes",
  },
];

function Services() {
  return (
    <>
      <section className="services-section" id="servicos">
        <div className="container">
          <div className="services-heading">
            <div>
              <p className="eyebrow">SERVIÇOS HP</p>
              <h2>
                Preparação do terreno
                <br />e demolições.
              </h2>
            </div>
            <p>Veja os serviços descritos pela HP Construções e indique no pedido o que precisa de resolver.</p>
          </div>
          <div className="services-grid">
            {services.map((service) => (
              <a className="service-card" href={service.href || "#contato"} id={service.id} key={service.number}>
                <span className="service-number">{service.number}</span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <span className="service-card-link">
                  {service.title === "Demolições" ? "Ver serviço" : "Descrever este serviço"}{" "}
                  <span aria-hidden="true">↗</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="ground-info" id="orcamento">
        <div className="container ground-inner">
          <div className="ground-copy">
            <p className="eyebrow">COMO PEDIR ORÇAMENTO</p>
            <h2>
              Comece por mostrar
              <br />o terreno.
            </h2>
            <p>
              Indique a localidade, a área aproximada e o serviço. O pedido é enviado de forma segura; o formulário não
              recebe fotografias.
            </p>
            <a className="ground-cta" href="#contato">
              Preparar pedido <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="ground-note">
            <span className="note-heading">INFORMAÇÕES QUE AJUDAM</span>
            <ul>
              <li>
                <span>01</span> Localidade ou concelho
              </li>
              <li>
                <span>02</span> Tamanho aproximado
              </li>
              <li>
                <span>03</span> O que pretende realizar
              </li>
            </ul>
            <p>Não precisa de indicar a medida exata. Uma estimativa é suficiente.</p>
          </div>
        </div>
      </section>
    </>
  );
}

export default Services;
