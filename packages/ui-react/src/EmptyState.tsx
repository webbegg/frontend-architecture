import { emptyStateRecipe } from "@repo/ui-recipes";

export interface EmptyStateProps {
  title: string;
  message: string;
}

export function EmptyState({ title, message }: EmptyStateProps) {
  const { root, title: titleSlot, message: messageSlot } = emptyStateRecipe();

  return (
    <div className={root()}>
      <div className={titleSlot()}>{title}</div>
      <div className={messageSlot()}>{message}</div>
    </div>
  );
}
