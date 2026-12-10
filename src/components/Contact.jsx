import React from "react";
import ArrowIcon from "./ArrowIcon.jsx";

function Contact() {
  return (
    <section className="contact" id="contato">
      <div className="container contact-inner">
        <div>
          <p className="eyebrow">HP CONSTRUÇÕES</p>
          <h2>Limpeza ou<br />demolição?</h2>
        </div>
        <div className="contact-action">
          <p>Conta pra gente onde fica e o que você precisa fazer.</p>
          <a
            className="button button-light"
            href="mailto:?subject=Or%C3%A7amento%20-%20HP%20Constru%C3%A7%C3%B5es&body=Ol%C3%A1%2C%20gostaria%20de%20conversar%20sobre%20um%20servi%C3%A7o."
          >
            Falar com a HP <ArrowIcon />
          </a>
        </div>
      </div>
    </section>
  );
}

export default Contact;
