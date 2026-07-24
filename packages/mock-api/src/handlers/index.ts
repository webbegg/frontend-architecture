import { hotelCatalogHandlers } from "./hotel-catalog.js";
import { reservationsHandlers } from "./reservations.js";

export const handlers = [...hotelCatalogHandlers, ...reservationsHandlers];
