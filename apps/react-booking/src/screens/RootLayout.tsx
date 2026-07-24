import type { ReactNode } from "react";

import { Link } from "../ui";

export interface RootLayoutProps {
  children: ReactNode;
}

// Backoffice admin shell (prototype #22, "sidebar console"): a persistent left
// rail replaces the customer chrome. Only Reservations is live today; Hotels /
// Settings are visible-but-disabled signposts for where the console grows next.
export function RootLayout({ children }: RootLayoutProps) {
  return (
    <div className="grid min-h-dvh grid-cols-1 md:grid-cols-[232px_1fr]">
      <aside className="flex flex-col gap-1 border-b border-border bg-surface p-4 md:border-b-0 md:border-r">
        <div className="mb-4 flex items-center gap-2 px-2 py-1 font-semibold tracking-tight">
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-md bg-primary text-sm text-primary-foreground"
          >
            ◧
          </span>
          Reservations Admin
        </div>
        <Link
          href="/reservations"
          variant="unstyled"
          className="rounded-md bg-selected px-3 py-2 text-sm font-semibold"
        >
          Reservations
        </Link>
        <div className="mt-3 px-2 text-[10px] font-semibold uppercase tracking-widest text-muted opacity-70">
          Catalog
        </div>
        <span
          aria-disabled="true"
          className="cursor-default rounded-md px-3 py-2 text-sm font-semibold text-muted opacity-40"
        >
          Hotels
        </span>
        <span
          aria-disabled="true"
          className="cursor-default rounded-md px-3 py-2 text-sm font-semibold text-muted opacity-40"
        >
          Settings
        </span>
      </aside>
      <main className="py-8">{children}</main>
    </div>
  );
}
