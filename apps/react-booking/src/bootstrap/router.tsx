import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";

import { toReservationId } from "@repo/reservations/domain";

import {
  ReservationDetailScreen,
  ReservationsListScreen,
  RootLayout,
} from "../screens";

// Code-based route tree — no router-plugin codegen. Three surfaces: the
// reservations list, its /reservations/$id drill-down, and "/" which redirects
// into the list. The route (composition root) brands the raw path param into a
// ReservationId before handing it to the screen — mirrors the Vue router.

const rootRoute = createRootRoute({
  component: () => (
    <RootLayout>
      <Outlet />
    </RootLayout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/reservations" });
  },
});

const reservationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/reservations",
  component: ReservationsListScreen,
});

const reservationDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/reservations/$id",
  component: ReservationDetailRoute,
});

function ReservationDetailRoute() {
  const { id } = reservationDetailRoute.useParams();
  return <ReservationDetailScreen id={toReservationId(id)} />;
}

const routeTree = rootRoute.addChildren([
  indexRoute,
  reservationsRoute,
  reservationDetailRoute,
]);

// BASE_URL is "/" except in the Pages demo build (scripts/build-demo.mjs).
export const router = createRouter({
  routeTree,
  basepath: import.meta.env.BASE_URL,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
