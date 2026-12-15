import React, { useState } from "react";
import ArrowIcon from "./ArrowIcon.jsx";
import "./QuoteForm.css";

const serviceOptions = [
  "Limpeza de terreno",
  "Remoção de pedras",
  "Nivelamento do terreno",
  "Preparação do terreno para construção",
  "Demolição",
  "Outro serviço",
];

function QuoteForm() {
  const [clientType, setClientType] = useState("particular");
  const [status, setStatus] = useState("");
  const [progress, setProgress] = useState(0);

  function updateProgress(form) {
    const data = new FormData(form);
    const requiredFields = ["name", "phone", "email", "location", "service"];

    if (clientType === "empresa") {
      requiredFields.push("company");
    }

    const completed = requiredFields.filter((field) => String(data.get(field) || "").trim()).length;
    setProgress(Math.round((completed / requiredFields.length) * 100));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setStatus("Pedido preenchido com sucesso. Quando o WhatsApp estiver ligado, poderá enviar o pedido directamente.");
  }

  return (
    <section className="quote-section" id="contato">
      <div className="container">
        <div className="quote-heading">
          <div>
            <p className="eyebrow">SOLICITE UM ORÇAMENTO</p>
            <h2>Vamos preparar o seu próximo projecto.</h2>
          </div>
          <p>
            Conte-nos o que pretende realizar e adicione informações úteis sobre o terreno.
            Não precisa indicar tudo com exactidão.
          </p>
        </div>

        <div className="quote-panel">
          <div className="quote-panel-heading">
            <span>HP CONSTRUÇÕES <span className="quote-divider">/</span> NOVO PEDIDO</span>
            <span>FORMULÁRIO</span>
          </div>

          <div className="quote-progress" aria-label={`Preenchimento do pedido: ${progress}%`}>
            <div className="quote-progress-label">
              <span>Dados essenciais</span>
              <strong>{progress}% concluído</strong>
            </div>
            <div className="quote-progress-track" aria-hidden="true">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>

          <form
            className="quote-form"
            onSubmit={handleSubmit}
            onChange={(event) => updateProgress(event.currentTarget)}
          >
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
                  placeholder="O seu nome e apelido"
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
                  placeholder="seu@email.com"
                  required
                />
              </label>

              <label className="form-field">
                <span>Localidade / concelho do terreno <span className="required-mark">*</span></span>
                <input
                  type="text"
                  name="location"
                  placeholder="Onde se encontra o terreno?"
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
                  placeholder="Descreva o estado do terreno e o que pretende realizar nele."
                />
              </label>
            </div>

            <div className="form-submit-row">
              <p>
                Este formulário é o primeiro passo. Os dados serão utilizados para preparar uma conversa clara sobre a sua necessidade.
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
