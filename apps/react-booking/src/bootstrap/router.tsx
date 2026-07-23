import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
  useNavigate,
} from "@tanstack/react-router";

import { toHotelId } from "@repo/hotel-catalog/domain";
import {
  DetailsScreen,
  ResultsScreen,
  RootLayout,
  SearchScreen,
} from "@repo/hotel-catalog/presentation/react";
import { decodeSearchCriteria } from "@repo/hotel-catalog/presentation/shared";

// Code-based route tree — no router-plugin codegen. Search-param validation
// goes through the ONE shared codec, mirroring the Vue router's guard.

const rootRoute = createRootRoute({
  component: () => (
    <RootLayout appName="React Booking">
      <Outlet />
    </RootLayout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: (search: Record<string, unknown>) => search,
  component: IndexComponent,
});

function IndexComponent() {
  const search = indexRoute.useSearch();
  const navigate = useNavigate();
  // The "Edit search" round-trip: valid params prefill the form, anything
  // else renders the pristine defaults.
  const initialCriteria = decodeSearchCriteria(search);
  return (
    <SearchScreen
      initialCriteria={initialCriteria}
      onSubmitNavigate={(queryString) => {
        // The codec produced the string params; /search re-decodes them.
        void navigate({
          to: "/search",
          search: Object.fromEntries(new URLSearchParams(queryString)),
        });
      }}
    />
  );
}

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/search",
  validateSearch: (search: Record<string, unknown>) => search,
  // Parity surface with the Vue guard: missing/invalid criteria → back home.
  // (Decode happens on the raw location — a null return from validateSearch
  // would be coerced to {} by the router and never reach beforeLoad.)
  beforeLoad: ({ location }) => {
    if (decodeSearchCriteria(location.search) === null) {
      throw redirect({ to: "/" });
    }
  },
  component: SearchResultsComponent,
});

function SearchResultsComponent() {
  const criteria = decodeSearchCriteria(searchRoute.useSearch());
  if (criteria === null) return null; // beforeLoad already redirected
  return <ResultsScreen criteria={criteria} />;
}

const detailsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/hotels/$hotelId",
  validateSearch: (search: Record<string, unknown>) =>
    decodeSearchCriteria(search),
  component: DetailsComponent,
});

function DetailsComponent() {
  const { hotelId } = detailsRoute.useParams();
  const criteria = detailsRoute.useSearch();
  return <DetailsScreen hotelId={toHotelId(hotelId)} criteria={criteria} />;
}

const routeTree = rootRoute.addChildren([
  indexRoute,
  searchRoute,
  detailsRoute,
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
