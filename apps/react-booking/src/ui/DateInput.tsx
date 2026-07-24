import { dateInputRecipe } from "@repo/ui/recipes";

export interface DateInputProps {
  value: string; // ISO-8601 date string (YYYY-MM-DD)
  onChange: (value: string) => void;
  id?: string;
  invalid?: boolean;
}

// Styled native date input — dates stay ISO strings end to end (ADR 0005).
export function DateInput({ value, onChange, id, invalid }: DateInputProps) {
  return (
    <input
      id={id}
      type="date"
      value={value}
      aria-invalid={invalid === true || undefined}
      onChange={(event) => onChange(event.target.value)}
      className={dateInputRecipe({ invalid })}
    />
  );
}
