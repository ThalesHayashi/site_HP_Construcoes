import { useEffect, useRef, useState } from "react";
import { type FieldErrors, type Resolver, useForm, useWatch } from "react-hook-form";
import ArrowIcon from "./ArrowIcon";
import FieldError, { errorProps } from "./FieldError";
import QuoteClientType from "./QuoteClientType";
import QuoteFields from "./QuoteFields";
import { emptyQuoteForm, type QuoteFormValues, toQuoteInput } from "./quoteFormValues";
import "./QuoteForm.css";

const failure = "Não foi possível enviar o pedido. Verifique a ligação à internet e tente novamente.";

// A ordem do ecrã, para focar o primeiro campo com erro.
const fieldOrder = [
  "name",
  "phone",
  "company",
  "email",
  "location",
  "service",
  "area",
  "details",
  "privacyNoticeAccepted",
] as const;

// A validação (e o Zod) só é descarregada quando alguém chega ao formulário.
const loadResolver = () => import("./quoteResolver");

const resolver: Resolver<QuoteFormValues> = async (values, context, options) => {
  try {
    const { quoteResolver } = await loadResolver();
    return await quoteResolver(values, context, options);
  } catch (error) {
    console.error("Quote validation could not be loaded", error);
    return { values: {}, errors: { root: { type: "load" } } };
  }
};

function QuoteForm() {
  const [status, setStatus] = useState("");
  const { register, control, handleSubmit, reset, setFocus, formState } = useForm({
    defaultValues: emptyQuoteForm,
    resolver,
    shouldFocusError: false,
  });
  const clientType = useWatch({ control, name: "clientType" });
  const { isSubmitting, errors, submitCount } = formState;
  const focusedSubmit = useRef(0);

  // Só depois de o erro estar no ecrã: assim o leitor de ecrã lê-o ao chegar ao campo.
  useEffect(() => {
    if (submitCount === focusedSubmit.current) return;
    focusedSubmit.current = submitCount;
    const first = fieldOrder.find((field) => errors[field]);
    if (first) setFocus(first);
  }, [submitCount, errors, setFocus]);

  async function send(values: QuoteFormValues) {
    setStatus("");
    try {
      const { createQuote } = await import("../lib/quotes");
      await createQuote(toQuoteInput(values));
      reset();
      setStatus("Pedido enviado. A equipa da HP Construções irá entrar em contacto.");
    } catch (error) {
      console.error("Quote submission failed", error);
      setStatus(failure);
    }
  }

  function showInvalid(invalid: FieldErrors<QuoteFormValues>) {
    setStatus(invalid.root ? failure : "");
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
            noValidate
            onSubmit={(event) => {
              // Limpar já: a mesma falha duas vezes seguidas tem de voltar a ser anunciada.
              setStatus("");
              handleSubmit(send, showInvalid)(event);
            }}
            onFocus={() => {
              // Falhar aqui não tem consequência: o envio volta a tentar e mostra o erro.
              loadResolver().catch(() => {});
            }}
            onChange={() => {
              setStatus("");
            }}
          >
            <p className="form-connection-note">
              Os seus dados são usados apenas para responder a este pedido de orçamento. Consulte a{" "}
              <a href="/privacidade">política de privacidade</a>.
            </p>
            <QuoteClientType register={register} selected={clientType} />

            <QuoteFields register={register} errors={errors} isCompany={clientType === "empresa"} />

            <div className="form-submit-row">
              <p>O pedido é guardado de forma segura para podermos responder.</p>
              <button className="button quote-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "A enviar..." : "Enviar pedido"} <ArrowIcon />
              </button>
            </div>
            <label className="privacy-consent">
              <input
                type="checkbox"
                {...register("privacyNoticeAccepted")}
                {...errorProps("privacyNoticeAccepted", errors.privacyNoticeAccepted)}
                required
              />
              <span>
                Li a{" "}
                <a href="/privacidade" target="_blank" rel="noreferrer">
                  política de privacidade
                </a>{" "}
                e autorizo o tratamento destes dados para resposta ao pedido.
              </span>
            </label>
            <FieldError name="privacyNoticeAccepted" error={errors.privacyNoticeAccepted} />
            {/* A região fica sempre no DOM: um leitor de ecrã só anuncia o que entra numa que já existia. */}
            <div aria-live="polite">
              {status && (
                <p className="form-status" role="status">
                  {status}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export default QuoteForm;
