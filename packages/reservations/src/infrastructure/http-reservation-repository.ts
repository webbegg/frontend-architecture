import type { ReservationsApi } from "@repo/api-client";

import type { ReservationRepository } from "../domain/repositories/reservation-repository.js";
import { toDomainReservation, toSnapshotDto } from "./reservation-mapper.js";

// Adapter over the reservations api-client, mirroring createHttpHotelRepository.
// The mappers are the anti-corruption seam: domain snapshot → wire on the way
// out, wire reservation → domain on the way back. api-client returns DTOs (the
// boundary matrix keeps it blind to the domain); infrastructure is the one
// layer that sees both. Apps wire it at their composition roots.
export function createHttpReservationRepository(
  api: ReservationsApi,
): ReservationRepository {
  return {
    async create(snapshot) {
      const dto = await api.createReservation({
        snapshot: toSnapshotDto(snapshot),
      });
      return toDomainReservation(dto);
    },
    async list() {
      const response = await api.listReservations();
      return response.reservations.map(toDomainReservation);
    },
    async getById(id) {
      const dto = await api.getReservationById(id);
      return toDomainReservation(dto);
    },
    async cancel(id, reason) {
      const dto = await api.cancelReservation(id, { reason });
      return toDomainReservation(dto);
    },
  };
}
