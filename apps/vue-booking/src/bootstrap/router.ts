import { createRouter, createWebHistory } from "vue-router";

import { toHotelId } from "@repo/hotel-catalog/domain";
import { decodeSearchCriteria } from "@repo/hotel-catalog/presentation";
import { toReservationId } from "@repo/reservations/domain";
import {
  BookingScreen,
  ConfirmationScreen,
  DetailsScreen,
  ResultsScreen,
  SearchScreen,
} from "../screens";

export const router = createRouter({
  // BASE_URL is "/" except in the Pages demo build (scripts/build-demo.mjs).
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      component: SearchScreen,
      props: (route) => ({
        initialCriteria: decodeSearchCriteria(route.query),
        onSubmitNavigate: (queryString: string) => {
          void router.push(`/search?${queryString}`);
        },
      }),
    },
    {
      path: "/search",
      component: ResultsScreen,
      // Parity surface with TanStack Router's validateSearch: invalid or
      // missing criteria bounce back to the search form.
      beforeEnter: (to) =>
        decodeSearchCriteria(to.query) === null ? { path: "/" } : true,
      props: (route) => ({
        criteria: decodeSearchCriteria(route.query),
      }),
    },
    {
      path: "/hotels/:hotelId",
      component: DetailsScreen,
      props: (route) => ({
        hotelId: toHotelId(String(route.params.hotelId)),
        criteria: decodeSearchCriteria(route.query),
        onNavigate: (path: string) => {
          void router.push(path);
        },
      }),
    },
    {
      path: "/hotels/:hotelId/book/:roomTypeId",
      component: BookingScreen,
      // Booking needs the Trip Context to freeze the snapshot; no dates → bounce
      // to search, so the screen's `criteria` is guaranteed non-null.
      beforeEnter: (to) =>
        decodeSearchCriteria(to.query) === null ? { path: "/" } : true,
      props: (route) => ({
        hotelId: toHotelId(String(route.params.hotelId)),
        roomTypeId: String(route.params.roomTypeId),
        criteria: decodeSearchCriteria(route.query),
        onNavigate: (path: string) => {
          void router.push(path);
        },
      }),
    },
    {
      path: "/reservations/:id",
      component: ConfirmationScreen,
      props: (route) => ({
        id: toReservationId(String(route.params.id)),
      }),
    },
  ],
});
