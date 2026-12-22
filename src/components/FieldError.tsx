import type { FieldError as FormError } from "react-hook-form";

const errorId = (name: string) => `quote-${name}-error`;

export function errorProps(name: string, error: FormError | undefined) {
  return error ? { "aria-invalid": true, "aria-describedby": errorId(name) } : {};
}

function FieldError({ name, error }: { name: string; error: FormError | undefined }) {
  if (!error) return null;
  return (
    <p className="field-error" id={errorId(name)}>
      {error.message}
    </p>
  );
}

export default FieldError;
