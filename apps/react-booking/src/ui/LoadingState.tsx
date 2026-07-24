import { loadingStateRecipe } from "@repo/ui/recipes";

export interface LoadingStateProps {
  label?: string;
}

export function LoadingState({ label = "Loading…" }: LoadingStateProps) {
  const { root, spinner, label: labelSlot } = loadingStateRecipe();

  return (
    <div className={root()} role="status">
      <div className={spinner()} aria-hidden="true" />
      <div className={labelSlot()}>{label}</div>
    </div>
  );
}
