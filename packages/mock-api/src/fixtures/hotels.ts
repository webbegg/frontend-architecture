import type { z } from "zod";

import {
  hotelDetailDtoSchema,
  type HotelDetailDto,
} from "@repo/contracts/hotel/hotel-detail";
import type { HotelSummaryDto } from "@repo/contracts/hotel/hotel-summary";

type HotelDetailInput = z.input<typeof hotelDetailDtoSchema>;

// 10 hand-authored hotels: Lisbon ×4, Porto ×3, Barcelona ×3.
// "lisbon" → healthy list · "portugal" → country match · "berlin" → empty state.
// chiado-express is the sparse hotel (1 image / 1 amenity / 1 room type);
// belem-riverside is the dense one (full amenity set, 6 images).
// Images are locally served placeholders under each app's public/, never external URLs.
const hotelDetailFixtures = [
  {
    id: "lisboa-plaza",
    name: "Lisboa Plaza",
    location: {
      city: "Lisbon",
      country: "Portugal",
      address: "Travessa do Salitre 7",
    },
    description:
      "A quiet classic just off Avenida da Liberdade, with a leafy courtyard and an unhurried breakfast room.",
    starRating: 4,
    amenities: ["wifi", "pool", "restaurant"],
    images: [
      "/images/hotels/lisboa-plaza-1.svg",
      "/images/hotels/lisboa-plaza-2.svg",
      "/images/hotels/lisboa-plaza-3.svg",
    ],
    roomTypes: [
      {
        id: "lisboa-plaza-deluxe-double",
        hotelId: "lisboa-plaza",
        name: "Deluxe Double",
        description: "Street-facing double with a writing desk.",
        maxOccupancy: 2,
        bedConfig: "1 king",
      },
      {
        id: "lisboa-plaza-courtyard-twin",
        hotelId: "lisboa-plaza",
        name: "Courtyard Twin",
        description: "Overlooks the inner courtyard; the quietest rooms in the house.",
        maxOccupancy: 2,
        bedConfig: "2 twins",
      },
    ],
  },
  {
    id: "alfama-terrace",
    name: "Alfama Terrace",
    location: {
      city: "Lisbon",
      country: "Portugal",
      address: "Rua de São Miguel 14",
    },
    description:
      "Tiled townhouse in the old quarter with a rooftop terrace over the Tagus.",
    starRating: 3,
    amenities: ["wifi", "parking", "restaurant"],
    images: [
      "/images/hotels/alfama-terrace-1.svg",
      "/images/hotels/alfama-terrace-2.svg",
    ],
    roomTypes: [
      {
        id: "alfama-terrace-standard-double",
        hotelId: "alfama-terrace",
        name: "Standard Double",
        description: "Compact double with azulejo details.",
        maxOccupancy: 2,
        bedConfig: "1 queen",
      },
      {
        id: "alfama-terrace-river-view",
        hotelId: "alfama-terrace",
        name: "River View Double",
        description: "Top floor, small balcony facing the river.",
        maxOccupancy: 2,
        bedConfig: "1 king",
      },
      {
        id: "alfama-terrace-family-room",
        hotelId: "alfama-terrace",
        name: "Family Room",
        description: "Two connecting rooms under the eaves.",
        maxOccupancy: 4,
        bedConfig: "1 queen + 2 twins",
      },
    ],
  },
  {
    id: "belem-riverside",
    name: "Belém Riverside",
    location: {
      city: "Lisbon",
      country: "Portugal",
      address: "Avenida Brasília 202",
    },
    description:
      "Glassy riverside flagship near the monastery: full spa floor, two restaurants, and a heated outdoor pool.",
    starRating: 5,
    amenities: ["wifi", "pool", "spa", "parking", "gym", "restaurant"],
    images: [
      "/images/hotels/belem-riverside-1.svg",
      "/images/hotels/belem-riverside-2.svg",
      "/images/hotels/belem-riverside-3.svg",
      "/images/hotels/belem-riverside-4.svg",
      "/images/hotels/belem-riverside-5.svg",
      "/images/hotels/belem-riverside-6.svg",
    ],
    roomTypes: [
      {
        id: "belem-riverside-classic-double",
        hotelId: "belem-riverside",
        name: "Classic Double",
        description: "Garden-side double on the lower floors.",
        maxOccupancy: 2,
        bedConfig: "1 king",
      },
      {
        id: "belem-riverside-river-suite",
        hotelId: "belem-riverside",
        name: "River Suite",
        description: "Corner suite with a panoramic river wall.",
        maxOccupancy: 3,
        bedConfig: "1 king + 1 sofa bed",
      },
      {
        id: "belem-riverside-family-suite",
        hotelId: "belem-riverside",
        name: "Family Suite",
        description: "Two bedrooms, one river-facing living room.",
        maxOccupancy: 5,
        bedConfig: "1 king + 2 twins + 1 sofa bed",
      },
      {
        id: "belem-riverside-penthouse",
        hotelId: "belem-riverside",
        name: "Penthouse",
        description: "Top-floor suite with private terrace and plunge pool.",
        maxOccupancy: 2,
        bedConfig: "1 emperor",
      },
    ],
  },
  {
    id: "chiado-express",
    name: "Chiado Express",
    location: {
      city: "Lisbon",
      country: "Portugal",
      address: "Rua Garrett 88",
    },
    description: "No-frills rooms above the bookshops of Chiado.",
    starRating: 2,
    amenities: ["wifi"],
    images: ["/images/hotels/chiado-express-1.svg"],
    roomTypes: [
      {
        id: "chiado-express-single",
        hotelId: "chiado-express",
        name: "Single",
        description: "Just the essentials, a short walk from everything.",
        maxOccupancy: 1,
        bedConfig: "1 single",
      },
    ],
  },
  {
    id: "porto-douro-view",
    name: "Porto Douro View",
    location: {
      city: "Porto",
      country: "Portugal",
      address: "Cais da Ribeira 31",
    },
    description:
      "Stacked granite houses joined into one hotel, every floor a little closer to the bridge.",
    starRating: 4,
    amenities: ["wifi", "spa", "restaurant"],
    images: [
      "/images/hotels/porto-douro-view-1.svg",
      "/images/hotels/porto-douro-view-2.svg",
      "/images/hotels/porto-douro-view-3.svg",
    ],
    roomTypes: [
      {
        id: "porto-douro-view-classic",
        hotelId: "porto-douro-view",
        name: "Classic Room",
        description: "Faces the alley; granite walls keep it cool.",
        maxOccupancy: 2,
        bedConfig: "1 queen",
      },
      {
        id: "porto-douro-view-bridge-double",
        hotelId: "porto-douro-view",
        name: "Bridge View Double",
        description: "The Dom Luís I bridge fills the window.",
        maxOccupancy: 2,
        bedConfig: "1 king",
      },
      {
        id: "porto-douro-view-attic-suite",
        hotelId: "porto-douro-view",
        name: "Attic Suite",
        description: "Sloped ceilings, skylights over the river.",
        maxOccupancy: 3,
        bedConfig: "1 king + 1 daybed",
      },
    ],
  },
  {
    id: "ribeira-boutique",
    name: "Ribeira Boutique",
    location: {
      city: "Porto",
      country: "Portugal",
      address: "Rua da Fonte Taurina 9",
    },
    description: "Six-room guesthouse behind a blue-tiled façade on the quay.",
    starRating: 3,
    amenities: ["wifi", "gym"],
    images: [
      "/images/hotels/ribeira-boutique-1.svg",
      "/images/hotels/ribeira-boutique-2.svg",
    ],
    roomTypes: [
      {
        id: "ribeira-boutique-cosy-double",
        hotelId: "ribeira-boutique",
        name: "Cosy Double",
        description: "Small, warm, and right on the quay.",
        maxOccupancy: 2,
        bedConfig: "1 double",
      },
      {
        id: "ribeira-boutique-loft",
        hotelId: "ribeira-boutique",
        name: "Loft",
        description: "Open mezzanine over a stone-walled sitting room.",
        maxOccupancy: 3,
        bedConfig: "1 queen + 1 single",
      },
    ],
  },
  {
    id: "porto-station-inn",
    name: "Porto Station Inn",
    location: {
      city: "Porto",
      country: "Portugal",
      address: "Praça Almeida Garrett 4",
    },
    description: "Plain rooms opposite the azulejo-covered São Bento station.",
    starRating: 2,
    amenities: ["wifi", "parking"],
    images: [
      "/images/hotels/porto-station-inn-1.svg",
      "/images/hotels/porto-station-inn-2.svg",
    ],
    roomTypes: [
      {
        id: "porto-station-inn-double",
        hotelId: "porto-station-inn",
        name: "Double",
        description: "Double-glazed against the square below.",
        maxOccupancy: 2,
        bedConfig: "1 double",
      },
      {
        id: "porto-station-inn-triple",
        hotelId: "porto-station-inn",
        name: "Triple",
        description: "Three beds, luggage racks, blackout blinds.",
        maxOccupancy: 3,
        bedConfig: "3 singles",
      },
    ],
  },
  {
    id: "barcelona-eixample",
    name: "Eixample Modernista",
    location: {
      city: "Barcelona",
      country: "Spain",
      address: "Carrer de Mallorca 255",
    },
    description:
      "Modernist block with a rooftop pool wedged between Gaudí façades.",
    starRating: 4,
    amenities: ["wifi", "pool", "gym", "restaurant"],
    images: [
      "/images/hotels/barcelona-eixample-1.svg",
      "/images/hotels/barcelona-eixample-2.svg",
      "/images/hotels/barcelona-eixample-3.svg",
      "/images/hotels/barcelona-eixample-4.svg",
    ],
    roomTypes: [
      {
        id: "barcelona-eixample-interior-double",
        hotelId: "barcelona-eixample",
        name: "Interior Double",
        description: "Faces the block's quiet inner garden.",
        maxOccupancy: 2,
        bedConfig: "1 queen",
      },
      {
        id: "barcelona-eixample-gallery-double",
        hotelId: "barcelona-eixample",
        name: "Gallery Double",
        description: "Glazed gallery over Carrer de Mallorca.",
        maxOccupancy: 2,
        bedConfig: "1 king",
      },
      {
        id: "barcelona-eixample-terrace-suite",
        hotelId: "barcelona-eixample",
        name: "Terrace Suite",
        description: "Private terrace with a sliver of Sagrada Família.",
        maxOccupancy: 4,
        bedConfig: "1 king + 1 sofa bed",
      },
    ],
  },
  {
    id: "gotic-quarter-rooms",
    name: "Gòtic Quarter Rooms",
    location: {
      city: "Barcelona",
      country: "Spain",
      address: "Carrer del Bisbe 3",
    },
    description: "Creaky, atmospheric rooms in a medieval lane.",
    starRating: 3,
    amenities: ["wifi"],
    images: [
      "/images/hotels/gotic-quarter-rooms-1.svg",
      "/images/hotels/gotic-quarter-rooms-2.svg",
    ],
    roomTypes: [
      {
        id: "gotic-quarter-rooms-double",
        hotelId: "gotic-quarter-rooms",
        name: "Double",
        description: "Stone walls, tiny balcony over the lane.",
        maxOccupancy: 2,
        bedConfig: "1 double",
      },
      {
        id: "gotic-quarter-rooms-twin",
        hotelId: "gotic-quarter-rooms",
        name: "Twin",
        description: "Two beds under a timbered ceiling.",
        maxOccupancy: 2,
        bedConfig: "2 twins",
      },
    ],
  },
  {
    id: "rambla-grand",
    name: "Rambla Grand",
    location: {
      city: "Barcelona",
      country: "Spain",
      address: "La Rambla 111",
    },
    description:
      "Belle-époque grande dame on the promenade, spa in the old ballroom.",
    starRating: 5,
    amenities: ["wifi", "pool", "spa", "gym", "restaurant"],
    images: [
      "/images/hotels/rambla-grand-1.svg",
      "/images/hotels/rambla-grand-2.svg",
      "/images/hotels/rambla-grand-3.svg",
      "/images/hotels/rambla-grand-4.svg",
      "/images/hotels/rambla-grand-5.svg",
    ],
    roomTypes: [
      {
        id: "rambla-grand-classic",
        hotelId: "rambla-grand",
        name: "Classic Room",
        description: "High ceilings, courtyard side.",
        maxOccupancy: 2,
        bedConfig: "1 queen",
      },
      {
        id: "rambla-grand-promenade-double",
        hotelId: "rambla-grand",
        name: "Promenade Double",
        description: "Juliet balcony over La Rambla.",
        maxOccupancy: 2,
        bedConfig: "1 king",
      },
      {
        id: "rambla-grand-royal-suite",
        hotelId: "rambla-grand",
        name: "Royal Suite",
        description: "The old ballroom's antechamber, now a suite.",
        maxOccupancy: 4,
        bedConfig: "1 emperor + 1 sofa bed",
      },
    ],
  },
] satisfies HotelDetailInput[];

// Parsed once at module load: importing the fixtures proves they honor the contract.
export const hotelDetails: HotelDetailDto[] = hotelDetailFixtures.map((h) =>
  hotelDetailDtoSchema.parse(h),
);

export function toHotelSummary(detail: HotelDetailDto): HotelSummaryDto {
  const mainImage = detail.images[0];
  if (mainImage === undefined) {
    throw new Error(`fixture ${detail.id} has no images`);
  }
  return {
    id: detail.id,
    name: detail.name,
    city: detail.location.city,
    country: detail.location.country,
    starRating: detail.starRating,
    mainImage,
    amenities: detail.amenities,
  };
}
