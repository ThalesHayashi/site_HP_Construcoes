import React, { useState } from "react";
import ArrowIcon from "./ArrowIcon.jsx";
import "./QuoteForm.css";

const serviceOptions = [
  "Limpeza de terreno",
  "Remoção de pedras",
  "Aplainamento / nivelamento do terreno",
  "Preparação do terreno para construção",
  "Demolição",
  "Outro serviço",
];

function QuoteForm() {
  const [clientType, setClientType] = useState("particular");
  const [status, setStatus] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    setStatus("Formulário validado, mas os dados não foram enviados porque o canal de atendimento ainda não está conectado.");
  }

  return (
    <section className="quote-section" id="contato">
      <div className="container">
        <div className="quote-heading">
          <div>
            <p className="eyebrow">PEDIDO DE ORÇAMENTO</p>
            <h2>O que precisa ser feito no terreno?</h2>
          </div>
          <p>
            Limpeza, retirada de pedras, nivelamento e preparação para construir.
            Conte um pouco do serviço.
          </p>
        </div>

        <div className="quote-panel">
          <div className="quote-panel-heading">
            <span>HP CONSTRUÇÕES <span className="quote-divider">/</span> NOVO PEDIDO</span>
            <span>FORMULÁRIO</span>
          </div>

          <form className="quote-form" onSubmit={handleSubmit}>
            <fieldset className="client-type">
              <legend>
                É particular ou empresa? <span className="required-mark">*</span>
              </legend>
              <div className="client-type-options">
                <label className={clientType === "particular" ? "client-type-option selected" : "client-type-option"}>
                  <input
                    type="radio"
                    name="clientType"
                    value="particular"
                    checked={clientType === "particular"}
                    onChange={() => setClientType("particular")}
                  />
                  Particular
                </label>
                <label className={clientType === "empresa" ? "client-type-option selected" : "client-type-option"}>
                  <input
                    type="radio"
                    name="clientType"
                    value="empresa"
                    checked={clientType === "empresa"}
                    onChange={() => setClientType("empresa")}
                  />
                  Empresa
                </label>
              </div>
            </fieldset>

            <div className="form-grid">
              <label className="form-field">
                <span>Nome completo <span className="required-mark">*</span></span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="Seu nome e sobrenome"
                  required
                />
              </label>

              <label className="form-field">
                <span>Telefone / WhatsApp <span className="required-mark">*</span></span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  placeholder="(00) 00000-0000"
                  required
                />
              </label>

              {clientType === "empresa" && (
                <label className="form-field">
                  <span>Nome da empresa <span className="required-mark">*</span></span>
                  <input type="text" name="company" autoComplete="organization" required />
                </label>
              )}

              <label className="form-field">
                <span>E-mail <span className="required-mark">*</span></span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="voce@exemplo.com"
                  required
                />
              </label>

              <label className="form-field">
                <span>Cidade / bairro do terreno <span className="required-mark">*</span></span>
                <input
                  type="text"
                  name="location"
                  placeholder="Onde fica o terreno?"
                  required
                />
              </label>

              <label className="form-field">
                <span>Serviço principal <span className="required-mark">*</span></span>
                <select name="service" defaultValue="" required>
                  <option value="" disabled>Escolha uma opção</option>
                  {serviceOptions.map((service) => (
                    <option key={service} value={service}>{service}</option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>Tamanho aproximado do terreno</span>
                <input
                  type="text"
                  name="area"
                  placeholder="Ex.: 500 m² ou não sei"
                />
              </label>

              <label className="form-field form-field-wide">
                <span>Mais detalhes sobre o serviço</span>
                <textarea
                  name="details"
                  rows="4"
                  placeholder="Conte como está o terreno e o que pretende fazer nele."
                />
              </label>
            </div>

            <div className="form-submit-row">
              <p>
                Formulário demonstrativo: ainda não envia informações. A conexão com o canal de atendimento será feita depois.
              </p>
              <button className="button quote-submit" type="submit">
                Enviar pedido <ArrowIcon />
              </button>
            </div>
            {status && <p className="form-status" role="status">{status}</p>}
          </form>
        </div>
      </div>
    </section>
  );
}

export default QuoteForm;
