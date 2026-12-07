import { FieldError } from "react-hook-form";

export default function ErrorInput({
  inputError,
}: {
  inputError: FieldError | undefined;
}) {
  if (!inputError) return;
  return (
    <p className="text-sm font-medium text-destructive">{inputError.message}</p>
  );
}
