import React from "react";
import ArrowIcon from "./ArrowIcon.jsx";

function Contact() {
  return (
    <section className="contact" id="contato">
      <div className="container contact-inner">
        <div>
          <p className="eyebrow">LIMPEZA DE TERRENO · HP CONSTRUÇÕES</p>
          <h2>Seu lote está<br />precisando de cuidado?</h2>
        </div>
        <div className="contact-action">
          <p>Conta pra gente onde fica e o que precisa ser feito.</p>
          <a
            className="button button-light"
            href="mailto:?subject=Or%C3%A7amento%20-%20limpeza%20de%20terreno&body=Ol%C3%A1%2C%20gostaria%20de%20conversar%20sobre%20a%20limpeza%20de%20um%20terreno."
          >
            Falar sobre meu terreno <ArrowIcon />
          </a>
        </div>
      </div>
    </section>
  );
}

export default Contact;
