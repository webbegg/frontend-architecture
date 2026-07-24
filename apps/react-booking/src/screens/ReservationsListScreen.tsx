import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";

import type { ReservationId } from "@repo/reservations/domain";
import type {
  ApiError,
  ReservationRowProps,
} from "@repo/reservations/presentation";
import {
  apiErrorToDisplay,
  reservationToRowProps,
} from "@repo/reservations/presentation";

import { EmptyState, ErrorState, LoadingState, StatusBadge } from "../ui";
import { useReservations } from "./ReservationsProvider.js";
import { badgeToneFor } from "./status-tone.js";

// Each row carries the raw ReservationId alongside the shared view-model so the
// reference can be a client-side drill-down link (typed router params), keeping
// the admin an SPA — a full reload would restart MSW and drop the cancel that
// invalidation is meant to surface.
type ReservationRow = ReservationRowProps & { id: ReservationId };

const column = createColumnHelper<ReservationRow>();

// Columns read straight off the shared reservationToRowProps view-model — the
// table adds no reservation knowledge of its own, only presentation. The
// reference is the drill-down handle into /reservations/$id.
const columns = [
  column.accessor("reference", {
    header: "Reference",
    cell: ({ row }) => (
      <Link
        to="/reservations/$id"
        params={{ id: row.original.id }}
        className="font-mono text-sm font-medium text-primary hover:underline"
      >
        {row.original.reference}
      </Link>
    ),
  }),
  column.accessor("guestName", {
    header: "Guest",
    cell: (info) => <span className="font-medium">{info.getValue()}</span>,
  }),
  column.display({
    id: "hotel",
    header: "Hotel",
    cell: ({ row }) => (
      <div>
        <div>{row.original.hotelName}</div>
        <div className="text-sm text-muted">{row.original.locationLabel}</div>
      </div>
    ),
  }),
  column.accessor("stayDates", {
    header: "Stay",
    cell: (info) => <span className="tabular-nums">{info.getValue()}</span>,
  }),
  column.accessor("status", {
    header: "Status",
    cell: (info) => {
      const status = info.getValue();
      return (
        <StatusBadge label={status.label} tone={badgeToneFor[status.tone]} />
      );
    },
  }),
  column.accessor("total", {
    header: "Total",
    cell: (info) => (
      <span className="font-medium tabular-nums">{info.getValue()}</span>
    ),
  }),
];

function cellClass(columnId: string, kind: "th" | "td"): string {
  const align = columnId === "total" ? "text-right" : "text-left";
  return kind === "th"
    ? `px-4 py-3 text-xs font-semibold uppercase tracking-wide text-muted ${align}`
    : `px-4 py-3 align-middle ${align}`;
}

export function ReservationsListScreen() {
  const { queries } = useReservations();
  const query = useQuery(queries.list());

  const rows: ReservationRow[] =
    query.data?.map((reservation) => ({
      ...reservationToRowProps(reservation),
      id: reservation.id,
    })) ?? [];

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="mx-auto w-full max-w-5xl px-6">
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Reservations</h1>
        {query.isSuccess ? (
          <span className="text-sm tabular-nums text-muted">
            {rows.length} total
          </span>
        ) : null}
      </div>

      {query.isPending ? (
        <LoadingState label="Loading reservations…" />
      ) : query.isError ? (
        <ReservationsError
          error={query.error}
          onRetry={() => void query.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          title="No reservations yet"
          message="Bookings created in the customer app will appear here."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-surface shadow-sm">
          <table className="w-full border-collapse text-left">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="border-b border-border bg-surface-hover"
                >
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className={cellClass(header.column.id, "th")}
                    >
                      {flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-border last:border-0 hover:bg-surface-hover"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td
                      key={cell.id}
                      className={cellClass(cell.column.id, "td")}
                    >
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ReservationsError({
  error,
  onRetry,
}: {
  error: unknown;
  onRetry: () => void;
}) {
  const display = apiErrorToDisplay(error as ApiError);
  return (
    <ErrorState
      title={display.title}
      message={display.message}
      actionLabel="Retry"
      onAction={onRetry}
    />
  );
}
