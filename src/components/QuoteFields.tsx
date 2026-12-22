import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { serviceOptions } from "../lib/quoteConstants";
import FieldError, { errorProps } from "./FieldError";
import type { QuoteFormValues } from "./quoteFormValues";

type Props = {
  register: UseFormRegister<QuoteFormValues>;
  errors: FieldErrors<QuoteFormValues>;
  isCompany: boolean;
};

function QuoteFields({ register, errors, isCompany }: Props) {
  return (
    <div className="form-grid">
      <div className="form-field-group">
        <label className="form-field">
          <span>
            Nome completo <span className="required-mark">*</span>
          </span>
          <input
            type="text"
            {...register("name")}
            {...errorProps("name", errors.name)}
            autoComplete="name"
            placeholder="O seu nome e apelido"
            required
          />
        </label>
        <FieldError name="name" error={errors.name} />
      </div>

      <div className="form-field-group">
        <label className="form-field">
          <span>
            Telefone / WhatsApp <span className="required-mark">*</span>
          </span>
          <input
            type="tel"
            {...register("phone")}
            {...errorProps("phone", errors.phone)}
            autoComplete="tel"
            placeholder="Inclua o indicativo, se aplicável"
            required
          />
        </label>
        <FieldError name="phone" error={errors.phone} />
      </div>

      {isCompany && (
        <div className="form-field-group">
          <label className="form-field">
            <span>
              Nome da empresa <span className="required-mark">*</span>
            </span>
            <input
              type="text"
              {...register("company", { shouldUnregister: true })}
              {...errorProps("company", errors.company)}
              autoComplete="organization"
              required
            />
          </label>
          <FieldError name="company" error={errors.company} />
        </div>
      )}

      <div className="form-field-group">
        <label className="form-field">
          <span>
            E-mail <span className="required-mark">*</span>
          </span>
          <input
            type="email"
            {...register("email")}
            {...errorProps("email", errors.email)}
            autoComplete="email"
            placeholder="seu@email.com"
            required
          />
        </label>
        <FieldError name="email" error={errors.email} />
      </div>

      <div className="form-field-group">
        <label className="form-field">
          <span>
            Localidade / concelho do terreno <span className="required-mark">*</span>
          </span>
          <input
            type="text"
            {...register("location")}
            {...errorProps("location", errors.location)}
            placeholder="Onde se encontra o terreno?"
            required
          />
        </label>
        <FieldError name="location" error={errors.location} />
      </div>

      <div className="form-field-group">
        <label className="form-field">
          <span>
            Serviço principal <span className="required-mark">*</span>
          </span>
          <select {...register("service")} {...errorProps("service", errors.service)} required>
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
        <FieldError name="service" error={errors.service} />
      </div>

      <div className="form-field-group">
        <label className="form-field">
          <span>Tamanho aproximado do terreno</span>
          <input
            type="text"
            {...register("area")}
            {...errorProps("area", errors.area)}
            placeholder="Ex.: 500 m² ou não sei"
          />
        </label>
        <FieldError name="area" error={errors.area} />
      </div>

      <div className="form-field-group form-field-wide">
        <label className="form-field">
          <span>Mais detalhes sobre o serviço</span>
          <textarea
            {...register("details")}
            {...errorProps("details", errors.details)}
            rows={4}
            placeholder="Descreva o estado do terreno e o que pretende realizar nele."
          />
        </label>
        <FieldError name="details" error={errors.details} />
      </div>
    </div>
  );
}

export default QuoteFields;
