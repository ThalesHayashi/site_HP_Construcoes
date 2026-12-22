import type { UseFormRegister } from "react-hook-form";
import { serviceOptions } from "../lib/quoteConstants";
import type { QuoteFormValues } from "./quoteFormValues";

type Props = {
  register: UseFormRegister<QuoteFormValues>;
  isCompany: boolean;
};

function QuoteFields({ register, isCompany }: Props) {
  return (
    <div className="form-grid">
      <label className="form-field">
        <span>
          Nome completo <span className="required-mark">*</span>
        </span>
        <input type="text" {...register("name")} autoComplete="name" placeholder="O seu nome e apelido" required />
      </label>

      <label className="form-field">
        <span>
          Telefone / WhatsApp <span className="required-mark">*</span>
        </span>
        <input
          type="tel"
          {...register("phone")}
          autoComplete="tel"
          placeholder="Inclua o indicativo, se aplicável"
          required
        />
      </label>

      {isCompany && (
        <label className="form-field">
          <span>
            Nome da empresa <span className="required-mark">*</span>
          </span>
          <input
            type="text"
            {...register("company", { shouldUnregister: true })}
            autoComplete="organization"
            required
          />
        </label>
      )}

      <label className="form-field">
        <span>
          E-mail <span className="required-mark">*</span>
        </span>
        <input type="email" {...register("email")} autoComplete="email" placeholder="seu@email.com" required />
      </label>

      <label className="form-field">
        <span>
          Localidade / concelho do terreno <span className="required-mark">*</span>
        </span>
        <input type="text" {...register("location")} placeholder="Onde se encontra o terreno?" required />
      </label>

      <label className="form-field">
        <span>
          Serviço principal <span className="required-mark">*</span>
        </span>
        <select {...register("service")} required>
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
        <input type="text" {...register("area")} placeholder="Ex.: 500 m² ou não sei" />
      </label>

      <label className="form-field form-field-wide">
        <span>Mais detalhes sobre o serviço</span>
        <textarea
          {...register("details")}
          rows={4}
          placeholder="Descreva o estado do terreno e o que pretende realizar nele."
        />
      </label>
    </div>
  );
}

export default QuoteFields;
