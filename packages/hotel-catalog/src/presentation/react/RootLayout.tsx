import type { ReactNode } from "react";

import { Container, Link, Surface } from "@repo/ui-react";

export interface RootLayoutProps {
  appName: string;
  children: ReactNode;
}

export function RootLayout({ appName, children }: RootLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Surface padding="none" className="rounded-none border-x-0 border-t-0">
        <Container size="wide" className="flex h-14 items-center">
          <Link href="/" variant="unstyled" className="font-semibold">
            {appName}
          </Link>
        </Container>
      </Surface>
      <main className="flex-1 py-8">{children}</main>
    </div>
  );
}
