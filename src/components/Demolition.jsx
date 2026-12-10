import React from "react";
import ArrowIcon from "./ArrowIcon.jsx";
import "./Demolition.css";

function Demolition() {
  return (
    <section className="demolition" id="demolicoes">
      <div className="container demolition-inner">
        <div className="demolition-copy">
          <p className="eyebrow">OUTRO SERVIÇO DA HP</p>
          <h2>Também fazemos<br />demolições.</h2>
          <p>
            Precisa remover uma construção? Conte pra gente o que precisa ser demolido e onde fica.
          </p>
          <a className="demolition-link" href="#contato">
            Conversar sobre demolição <ArrowIcon />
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
