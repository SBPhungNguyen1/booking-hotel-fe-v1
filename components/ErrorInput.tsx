// import { FieldError } from "react-hook-form";

// export default function ErrorInput({
//   inputError,
// }: {
//   inputError: FieldError | undefined;
// }) {
//   if (!inputError) return;
//   return (
//     <p className="text-sm font-medium text-destructive">{inputError.message}</p>
//   );
// }

import type { FieldError, Merge } from "react-hook-form";

type ErrorInputProps = {
  inputError:
    | FieldError
    | Merge<FieldError, (FieldError | undefined)[]>
    | undefined;
};

export default function ErrorInput({ inputError }: ErrorInputProps) {
  if (!inputError) return null;

  const message = inputError.message;

  if (!message) return null;

  return <p className="text-sm font-medium text-destructive">{message}</p>;
}
