import type { QuoteInput } from "../schemas/quote";

export type QuoteFormValues = {
  clientType: QuoteInput["clientType"];
  name: string;
  phone: string;
  company: string;
  email: string;
  location: string;
  service: string;
  area: string;
  details: string;
  privacyNoticeAccepted: boolean;
};

export const emptyQuoteForm: QuoteFormValues = {
  clientType: "particular",
  name: "",
  phone: "",
  company: "",
  email: "",
  location: "",
  service: "",
  area: "",
  details: "",
  privacyNoticeAccepted: false,
};

// O pedido tal como é gravado: espaços aparados e nome de empresa só para empresas.
export function toQuoteInput(values: QuoteFormValues): QuoteInput {
  return {
    clientType: values.clientType,
    name: values.name.trim(),
    company: values.clientType === "empresa" ? (values.company ?? "").trim() : "",
    phone: values.phone.trim(),
    email: values.email.trim(),
    location: values.location.trim(),
    serviceCode: values.service ?? "",
    plotSize: values.area.trim(),
    details: values.details.trim(),
  };
}
