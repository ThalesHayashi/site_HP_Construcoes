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
  const [copyStatus, setCopyStatus] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fields = [
      ["Tipo de cliente", clientType === "empresa" ? "Empresa" : "Particular"],
      ["Nome", data.get("name")],
      ...(clientType === "empresa" ? [["Empresa", data.get("company")]] : []),
      ["Telefone / WhatsApp", data.get("phone")],
      ["E-mail", data.get("email")],
      ["Localidade / concelho", data.get("location")],
      ["Serviço", data.get("service")],
      ["Área aproximada", data.get("area") || "Não indicada"],
      ["Detalhes", data.get("details") || "Não indicados"],
    ];
    setStatus(fields.map(([label, value]) => `${label}: ${value}`).join("\n"));
    setCopyStatus("");
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(status);
      setCopyStatus("Rascunho copiado.");
    } catch {
      setCopyStatus("Não foi possível copiar automaticamente. Selecione e copie o texto abaixo.");
    }
  }

  return (
    <section className="quote-section" id="contato">
      <div className="container">
        <div className="quote-heading">
          <div>
            <p className="eyebrow">SOLICITE UM ORÇAMENTO</p>
            <h2>Vamos preparar o seu próximo projeto.</h2>
          </div>
          <p>
            Conte-nos o que pretende realizar e adicione informações úteis sobre o terreno.
            Não precisa indicar tudo com exactidão.
          </p>
        </div>

        <div className="quote-panel">
          <div className="quote-panel-heading">
            <span>HP CONSTRUÇÕES <span className="quote-divider">/</span> PEDIDO DE ORÇAMENTO</span>
            <span>RASCUNHO LOCAL</span>
          </div>

          <form
            className="quote-form"
            onSubmit={handleSubmit}
            onChange={() => {
              setStatus("");
              setCopyStatus("");
            }}
          >
            <p className="form-connection-note">
              Este formulário não envia os dados; o rascunho só fica visível nesta página. Para ativar o envio, falta confirmar um canal de atendimento e ligar o formulário a esse serviço.
            </p>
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
                  placeholder="Inclua o indicativo, se aplicável"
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
                Os dados ficam nesta página enquanto prepara o rascunho. Nada será enviado.
              </p>
              <button className="button quote-submit" type="submit">
                Preparar pedido <ArrowIcon />
              </button>
            </div>
            {status && (
              <div className="form-status" role="status">
                <strong>Rascunho preparado neste dispositivo.</strong>
                <p>O pedido não foi enviado. Copie o texto e envie por um canal de contacto confirmado.</p>
                <textarea aria-label="Rascunho do pedido de orçamento" readOnly rows="9" value={status} onFocus={(event) => event.target.select()} />
                <div className="draft-actions">
                  <button className="draft-copy" type="button" onClick={copyDraft}>Copiar rascunho</button>
                  <span>{copyStatus}</span>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}

export default QuoteForm;
