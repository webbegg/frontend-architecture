import { useState, type ReactNode } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import type { ReservationId } from "@repo/reservations/domain";
import type { ApiError } from "@repo/reservations/presentation";
import {
  apiErrorToDisplay,
  reservationKeys,
  reservationToDetailProps,
  type ReservationDetailProps,
} from "@repo/reservations/presentation";

import {
  Button,
  ErrorState,
  Input,
  LoadingState,
  Separator,
  StatusBadge,
  Surface,
} from "../ui";
import { useReservations } from "./ReservationsProvider.js";
import { badgeToneFor } from "./status-tone.js";

// The admin drill-down (prototype #22, direction A "sidebar console"): the
// frozen snapshot + charges on the left, the lead-guest card + cancel panel on
// the right. Everything reads the shared reservationToDetailProps view-model —
// the screen adds no reservation knowledge, only the framework wiring and the
// cancel interaction.
export function ReservationDetailScreen({ id }: { id: ReservationId }) {
  const { queries } = useReservations();
  const query = useQuery(queries.detail(id));

  if (query.isPending) {
    return (
      <DetailShell>
        <LoadingState label="Loading reservation…" />
      </DetailShell>
    );
  }

  if (query.isError) {
    const display = apiErrorToDisplay(query.error as unknown as ApiError);
    return (
      <DetailShell>
        {display.flavor === "not-found" ? (
          <ErrorState
            title={display.title}
            message={display.message}
            actionLabel="Back to reservations"
            actionHref="/reservations"
          />
        ) : (
          <ErrorState
            title={display.title}
            message={display.message}
            actionLabel="Retry"
            onAction={() => void query.refetch()}
          />
        )}
      </DetailShell>
    );
  }

  const details = reservationToDetailProps(query.data);

  return (
    <DetailShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-lg font-semibold tracking-tight">
            {details.reference}
          </span>
          <StatusBadge
            label={details.status.label}
            tone={badgeToneFor[details.status.tone]}
          />
        </div>
        <Link
          to="/reservations"
          className="text-sm text-primary hover:underline"
        >
          ← Reservations
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-6">
          <StaySection details={details} />
          <ChargesSection details={details} />
        </div>
        <div className="flex flex-col gap-6">
          <GuestSection details={details} />
          <CancelSection id={id} details={details} />
        </div>
      </div>
    </DetailShell>
  );
}

function DetailShell({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-5xl px-6">{children}</div>;
}

function StaySection({ details }: { details: ReservationDetailProps }) {
  return (
    <Surface padding="lg">
      <h2 className="text-lg font-semibold tracking-tight">
        {details.hotelName}
      </h2>
      <p className="text-sm text-muted">{details.locationLabel}</p>
      <Separator />
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        <Row label="Room">
          {details.roomTypeName} · {details.bedConfig}
        </Row>
        <Row label="Dates">
          {details.stayDates} · {details.nights}
        </Row>
      </dl>
    </Surface>
  );
}

function ChargesSection({ details }: { details: ReservationDetailProps }) {
  return (
    <Surface padding="lg">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
        Charges
      </h3>
      <div className="mt-3 flex items-baseline justify-between text-sm">
        <span className="text-muted">{details.pricePerNight} / night</span>
        <span className="tabular-nums">{details.nights}</span>
      </div>
      <Separator />
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium">Total</span>
        <span className="text-lg font-semibold tabular-nums">
          {details.total}
        </span>
      </div>
    </Surface>
  );
}

function GuestSection({ details }: { details: ReservationDetailProps }) {
  return (
    <Surface padding="lg">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
        Lead guest
      </h3>
      <p className="mt-3 font-medium">{details.guestName}</p>
      <p className="text-sm text-muted">{details.guestEmail}</p>
      <p className="text-sm text-muted">{details.guestPhone}</p>
    </Surface>
  );
}

// The cancel panel is inline, not a modal (the map left this to #24): a confirmed
// reservation shows a reason field + Cancel button; a cancelled one shows its
// recorded cancellation and no affordance. Cancelability comes from the domain
// via details.canCancel — the screen never re-derives the policy.
function CancelSection({
  id,
  details,
}: {
  id: ReservationId;
  details: ReservationDetailProps;
}) {
  const { mutations } = useReservations();
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");

  const cancelMutation = useMutation({
    ...mutations.cancel(),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: reservationKeys.list(),
      });
      void queryClient.invalidateQueries({
        queryKey: reservationKeys.detail(id),
      });
    },
  });

  if (details.cancellation) {
    return (
      <Surface padding="lg">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
          Cancelled
        </h3>
        <p className="mt-3 text-sm">{details.cancellation.reason}</p>
        <p className="mt-1 text-sm text-muted">
          {details.cancellation.cancelledOn}
        </p>
      </Surface>
    );
  }

  if (!details.canCancel) return null;

  const trimmed = reason.trim();
  const failure = cancelMutation.isError
    ? apiErrorToDisplay(cancelMutation.error as unknown as ApiError)
    : null;

  return (
    <Surface padding="lg">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">
        Cancel reservation
      </h3>
      <p className="mt-2 text-sm text-muted">
        This can't be undone. Record why the reservation is being cancelled.
      </p>
      <div className="mt-3 flex flex-col gap-3">
        <label htmlFor="cancel-reason" className="sr-only">
          Cancellation reason
        </label>
        <Input
          id="cancel-reason"
          value={reason}
          onChange={setReason}
          placeholder="Reason for cancellation"
          invalid={failure !== null}
        />
        {failure ? (
          <p className="text-sm text-danger" role="alert">
            {failure.message}
          </p>
        ) : null}
        <Button
          tone="primary"
          disabled={trimmed === "" || cancelMutation.isPending}
          onClick={() => cancelMutation.mutate({ id, reason: trimmed })}
        >
          {cancelMutation.isPending ? "Cancelling…" : "Cancel reservation"}
        </Button>
      </div>
    </Surface>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd className="text-right">{children}</dd>
    </>
  );
}
