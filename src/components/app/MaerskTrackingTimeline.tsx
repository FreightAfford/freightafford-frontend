import { FlaskConical, Radar, RefreshCw } from "lucide-react";
import moment from "moment";
import {
  useGetBookingMaerskEvents,
  useSyncBookingMaersk,
} from "../../hooks/useBookingService";
import {
  isDemoTracking,
  setDemoTracking,
  type DemoRoute,
} from "../../services/api/maerskMock";
import Button from "../Button";
import TrackingEvents from "./TrackingEvents";

interface MaerskTrackingTimelineProps {
  bookingId: string;
  isStaff: boolean;
  hasReference: boolean;
  lastSyncedAt?: string;
  // Only used to build the development demo journey.
  route?: DemoRoute;
}

// Live Maersk Track & Trace events for a booking. The backend picks the
// carrier booking number or first container to track.
const MaerskTrackingTimeline = ({
  bookingId,
  isStaff,
  hasReference,
  lastSyncedAt,
  route,
}: MaerskTrackingTimelineProps) => {
  const demo = isDemoTracking();
  const { tracking, isPending, isFetching, error } = useGetBookingMaerskEvents(
    bookingId,
    hasReference || demo,
    route,
  );
  const { syncBooking, isPending: isSyncing } = useSyncBookingMaersk();

  // Customers don't see the panel until there's something to track
  if (!hasReference && !isStaff && !demo) return null;

  const events = tracking?.events ?? [];
  const canSync = (isStaff && hasReference) || demo;

  return (
    <section
      aria-labelledby="tracking-title"
      className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 @xl:p-6"
    >
      <div className="@container">
        <div className="mb-6 flex flex-col gap-4 @2xl:flex-row @2xl:items-start @2xl:justify-between">
          <div className="min-w-0">
            <h2
              id="tracking-title"
              className="flex flex-wrap items-center gap-2.5 text-base font-bold text-slate-900"
            >
              <Radar aria-hidden="true" className="text-brand h-5 w-5" />
              Live tracking
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                Maersk
              </span>
              {demo && (
                <span className="bg-ochre/15 rounded-full px-2 py-0.5 text-xs font-semibold text-[#9a6a0c]">
                  Demo data
                </span>
              )}
            </h2>
            {tracking?.reference && (
              <p className="mt-1 text-sm text-slate-500">
                Tracking{" "}
                <span className="font-medium text-slate-700 tabular-nums">
                  {tracking.reference}
                </span>
                {!demo &&
                  lastSyncedAt &&
                  `, synced ${moment(lastSyncedAt).fromNow()}`}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {import.meta.env.DEV && (
              <Button
                icon={FlaskConical}
                variant="outline"
                onClick={() => {
                  setDemoTracking(!demo);
                  window.location.reload();
                }}
                className="h-10 rounded-xl px-3.5 text-sm font-semibold"
                title="Development only: show a made-up journey"
              >
                {demo ? "Use live data" : "Demo tracking"}
              </Button>
            )}
            {canSync && (
              <Button
                icon={RefreshCw}
                variant="outline"
                onClick={() => syncBooking(bookingId)}
                isLoading={isSyncing || isFetching}
                disabled={isSyncing || isFetching}
                className="h-10 rounded-xl px-3.5 text-sm font-semibold"
                title={
                  demo
                    ? "Move the demo journey on by one event"
                    : "Update dates, vessel and status from Maersk"
                }
              >
                Sync now
              </Button>
            )}
          </div>
        </div>

        {!hasReference && !demo ? (
          <p className="rounded-xl bg-slate-50 p-4 text-slate-600">
            Add the carrier booking number (or a container number) to start live
            tracking from Maersk.
          </p>
        ) : isPending ? (
          <div className="space-y-3" aria-label="Loading tracking events">
            <div className="h-20 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none" />
            <div className="h-32 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none" />
          </div>
        ) : error ? (
          <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
            {error.message ??
              "Live tracking is unavailable right now. Try again in a minute."}
          </p>
        ) : !events.length ? (
          <p className="rounded-xl bg-slate-50 p-4 text-slate-600">
            Maersk hasn't published events for {tracking?.reference} yet. They
            usually appear once the empty container is picked up.
          </p>
        ) : (
          <TrackingEvents events={events} />
        )}
      </div>
    </section>
  );
};

export default MaerskTrackingTimeline;
