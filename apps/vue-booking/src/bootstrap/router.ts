import { createRouter, createWebHistory } from "vue-router";

import { toHotelId } from "@repo/hotel-catalog/domain";
import { decodeSearchCriteria } from "@repo/hotel-catalog/presentation/shared";
import {
  DetailsScreen,
  ResultsScreen,
  SearchScreen,
} from "@repo/hotel-catalog/presentation/vue";

export const router = createRouter({
  history: createWebHistory(),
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
      }),
    },
  ],
});
