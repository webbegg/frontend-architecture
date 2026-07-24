import { errorStateRecipe } from "@repo/ui/recipes";

import { Button } from "./Button.js";
import { Link } from "./Link.js";

export interface ErrorStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void; // renders a Button (e.g. Retry)
  actionHref?: string; // renders a Link (e.g. Go home)
}

export function ErrorState({
  title,
  message,
  actionLabel,
  onAction,
  actionHref,
}: ErrorStateProps) {
  const {
    root,
    title: titleSlot,
    message: messageSlot,
    actions,
  } = errorStateRecipe();

  const hasAction =
    actionLabel !== undefined &&
    (onAction !== undefined || actionHref !== undefined);

  return (
    <div className={root()} role="alert">
      <div className={titleSlot()}>{title}</div>
      <div className={messageSlot()}>{message}</div>
      {hasAction ? (
        <div className={actions()}>
          {onAction !== undefined ? (
            <Button tone="neutral" onClick={onAction}>
              {actionLabel}
            </Button>
          ) : actionHref !== undefined ? (
            <Link href={actionHref}>{actionLabel}</Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
