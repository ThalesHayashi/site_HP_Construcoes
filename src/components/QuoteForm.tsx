import { type SubmitEvent, useState } from "react";
import type { QuoteInput } from "../lib/firebase";
import ArrowIcon from "./ArrowIcon";
import "./QuoteForm.css";

const serviceOptions = [
  { value: "limpeza-terreno", label: "Limpeza de terreno" },
  { value: "remocao-pedras", label: "Remoção de pedras" },
  { value: "nivelamento", label: "Nivelamento do terreno" },
  { value: "preparacao-construcao", label: "Preparação do terreno para construção" },
  { value: "demolicao", label: "Demolição" },
  { value: "outro", label: "Outro serviço" },
];

// Os campos do formulário são todos de texto; um nome errado ou em falta é erro de programação.
function readText(data: FormData, name: string): string {
  const value = data.get(name);
  if (typeof value !== "string") throw new Error(`Campo de texto em falta no formulário: ${name}`);
  return value;
}

function QuoteForm() {
  const [clientType, setClientType] = useState<QuoteInput["clientType"]>("particular");
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setIsSubmitting(true);
    setStatus("");
    try {
      const { submitQuote } = await import("../lib/firebase");
      await submitQuote({
        clientType,
        name: readText(data, "name").trim(),
        company: clientType === "empresa" ? readText(data, "company").trim() : "",
        phone: readText(data, "phone").trim(),
        email: readText(data, "email").trim(),
        location: readText(data, "location").trim(),
        serviceCode: readText(data, "service"),
        plotSize: readText(data, "area").trim(),
        details: readText(data, "details").trim(),
      });
      form.reset();
      setClientType("particular");
      setStatus("Pedido enviado. A equipa da HP Construções irá entrar em contacto.");
    } catch (error) {
      console.error("Quote submission failed", error);
      setStatus("Não foi possível enviar o pedido. Tente novamente mais tarde ou contacte-nos por telefone.");
    } finally {
      setIsSubmitting(false);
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
            Conte-nos o que pretende realizar e adicione informações úteis sobre o terreno. Não precisa indicar tudo com
            exactidão.
          </p>
        </div>

        <div className="quote-panel">
          <div className="quote-panel-heading">
            <span>
              HP CONSTRUÇÕES <span className="quote-divider">/</span> PEDIDO DE ORÇAMENTO
            </span>
            <span>ENVIO SEGURO</span>
          </div>

          <form
            className="quote-form"
            onSubmit={handleSubmit}
            onChange={() => {
              setStatus("");
            }}
          >
            <p className="form-connection-note">
              Os seus dados são usados apenas para responder a este pedido de orçamento. Consulte a{" "}
              <a href="/privacidade">política de privacidade</a>.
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
                <span>
                  Nome completo <span className="required-mark">*</span>
                </span>
                <input type="text" name="name" autoComplete="name" placeholder="O seu nome e apelido" required />
              </label>

              <label className="form-field">
                <span>
                  Telefone / WhatsApp <span className="required-mark">*</span>
                </span>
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
                  <span>
                    Nome da empresa <span className="required-mark">*</span>
                  </span>
                  <input type="text" name="company" autoComplete="organization" required />
                </label>
              )}

              <label className="form-field">
                <span>
                  E-mail <span className="required-mark">*</span>
                </span>
                <input type="email" name="email" autoComplete="email" placeholder="seu@email.com" required />
              </label>

              <label className="form-field">
                <span>
                  Localidade / concelho do terreno <span className="required-mark">*</span>
                </span>
                <input type="text" name="location" placeholder="Onde se encontra o terreno?" required />
              </label>

              <label className="form-field">
                <span>
                  Serviço principal <span className="required-mark">*</span>
                </span>
                <select name="service" defaultValue="" required>
                  <option value="" disabled>
                    Escolha uma opção
                  </option>
                  {serviceOptions.map((service) => (
                    <option key={service.value} value={service.value}>
                      {service.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-field">
                <span>Tamanho aproximado do terreno</span>
                <input type="text" name="area" placeholder="Ex.: 500 m² ou não sei" />
              </label>

              <label className="form-field form-field-wide">
                <span>Mais detalhes sobre o serviço</span>
                <textarea
                  name="details"
                  rows={4}
                  placeholder="Descreva o estado do terreno e o que pretende realizar nele."
                />
              </label>
            </div>

            <div className="form-submit-row">
              <p>O pedido é guardado de forma segura para podermos responder.</p>
              <button className="button quote-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "A enviar..." : "Enviar pedido"} <ArrowIcon />
              </button>
            </div>
            <label className="privacy-consent">
              <input type="checkbox" name="privacyNoticeAccepted" required />
              <span>
                Li a{" "}
                <a href="/privacidade" target="_blank" rel="noreferrer">
                  política de privacidade
                </a>{" "}
                e autorizo o tratamento destes dados para resposta ao pedido.
              </span>
            </label>
            {status && (
              <p className="form-status" role="status">
                {status}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}

export default QuoteForm;
