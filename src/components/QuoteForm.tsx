import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import ArrowIcon from "./ArrowIcon";
import QuoteClientType from "./QuoteClientType";
import QuoteFields from "./QuoteFields";
import { emptyQuoteForm, type QuoteFormValues, toQuoteInput } from "./quoteFormValues";
import "./QuoteForm.css";

function QuoteForm() {
  const [status, setStatus] = useState("");
  const { register, control, handleSubmit, reset, formState } = useForm({ defaultValues: emptyQuoteForm });
  const clientType = useWatch({ control, name: "clientType" });
  const { isSubmitting } = formState;

  async function send(values: QuoteFormValues) {
    setStatus("");
    try {
      const { createQuote } = await import("../lib/quotes");
      await createQuote(toQuoteInput(values));
      reset();
      setStatus("Pedido enviado. A equipa da HP Construções irá entrar em contacto.");
    } catch (error) {
      console.error("Quote submission failed", error);
      setStatus("Não foi possível enviar o pedido. Tente novamente mais tarde ou contacte-nos por telefone.");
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
            onSubmit={handleSubmit(send)}
            onChange={() => {
              setStatus("");
            }}
          >
            <p className="form-connection-note">
              Os seus dados são usados apenas para responder a este pedido de orçamento. Consulte a{" "}
              <a href="/privacidade">política de privacidade</a>.
            </p>
            <QuoteClientType register={register} selected={clientType} />

            <QuoteFields register={register} isCompany={clientType === "empresa"} />

            <div className="form-submit-row">
              <p>O pedido é guardado de forma segura para podermos responder.</p>
              <button className="button quote-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "A enviar..." : "Enviar pedido"} <ArrowIcon />
              </button>
            </div>
            <label className="privacy-consent">
              <input type="checkbox" {...register("privacyNoticeAccepted")} required />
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
