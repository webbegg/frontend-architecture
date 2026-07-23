import { inputRecipe } from "@repo/ui-recipes";

export interface InputProps {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  placeholder?: string;
  invalid?: boolean;
  type?: "text" | "search" | "email";
}

export function Input({
  value,
  onChange,
  id,
  placeholder,
  invalid,
  type = "text",
}: InputProps) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      placeholder={placeholder}
      aria-invalid={invalid === true || undefined}
      onChange={(event) => onChange(event.target.value)}
      className={inputRecipe({ invalid })}
    />
  );
}
