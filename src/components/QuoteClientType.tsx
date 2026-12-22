import type { UseFormRegister } from "react-hook-form";
import type { QuoteFormValues } from "./quoteFormValues";

type Props = {
  register: UseFormRegister<QuoteFormValues>;
  selected: QuoteFormValues["clientType"];
};

function QuoteClientType({ register, selected }: Props) {
  return (
    <fieldset className="client-type">
      <legend>
        É particular ou empresa? <span className="required-mark">*</span>
      </legend>
      <div className="client-type-options">
        <label className={selected === "particular" ? "client-type-option selected" : "client-type-option"}>
          <input type="radio" value="particular" {...register("clientType")} />
          Particular
        </label>
        <label className={selected === "empresa" ? "client-type-option selected" : "client-type-option"}>
          <input type="radio" value="empresa" {...register("clientType")} />
          Empresa
        </label>
      </div>
    </fieldset>
  );
}

export default QuoteClientType;
