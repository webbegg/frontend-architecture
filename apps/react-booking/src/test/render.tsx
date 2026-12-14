import type { ReactElement } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  type AnyRouter,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { render, type RenderResult } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";

import { ReservationsProvider } from "../screens/ReservationsProvider";
import { createFakeReservations, type FakeReservations } from "./fakes";

export interface RenderWithProvidersOptions {
  fakes?: FakeReservations;
  // Where the memory history starts; the screen under test renders there.
  path?: string;
}

// Renders a screen the way the app composes it, minus real infrastructure: a
// fresh QueryClient (no retries), the ReservationsProvider fed by fakes, and a
// minimal memory-history router so TanStack `Link` resolves. The screen is the
// root route's component, so it shows whatever path the history starts at; the
// two reservation paths are declared so links to them resolve to real hrefs.
export type RenderWithProvidersResult = RenderResult & {
  user: UserEvent;
  router: AnyRouter;
  queryClient: QueryClient;
  fakes: FakeReservations;
};

export async function renderWithProviders(
  ui: ReactElement,
  {
    fakes = createFakeReservations(),
    path = "/reservations",
  }: RenderWithProvidersOptions = {},
): Promise<RenderWithProvidersResult> {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const rootRoute = createRootRoute({ component: () => ui });
  const routeTree = rootRoute.addChildren([
    createRoute({ getParentRoute: () => rootRoute, path: "/reservations" }),
    createRoute({ getParentRoute: () => rootRoute, path: "/reservations/$id" }),
  ]);
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  await router.load();

  const user = userEvent.setup();
  const result = render(
    <QueryClientProvider client={queryClient}>
      <ReservationsProvider queries={fakes.queries} mutations={fakes.mutations}>
        <RouterProvider router={router} />
      </ReservationsProvider>
    </QueryClientProvider>,
  );

  return { ...result, user, router, queryClient, fakes };
}
