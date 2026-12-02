import { ArrowRight, Radar, Search, SearchX } from "lucide-react";
import { motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import Button from "../../../components/Button";
import SmallLoader from "../../../components/SmallLoader";
import TrackingEvents from "../../../components/app/TrackingEvents";
import LockedTrackTrace from "../../../components/app/tracking/LockedTrackTrace";
import { useUser } from "../../../hooks/useAuthService";
import { useKycStatus } from "../../../hooks/useKycService";
import { useSearchShipment } from "../../../hooks/useTrackingService";
import { useUrlState } from "../../../hooks/useUrlState";
import { stagger } from "../../../utils/motion";

// Same rule the server uses: letters and digits only, upper case.
const normalise = (value: string) =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, "");

// Track & Trace: follow any Maersk shipment booked through Freight Afford by
// one of its numbers. Staff always see it; customers once their business is
// verified (the API checks the same). The number lives in the URL, so a
// reload or a shared link shows the same shipment.
const TrackTrace = () => {
  const { params, update } = useUrlState();
  const ref = params.get("ref") ?? "";
  const [value, setValue] = useState(ref);
  const [inputError, setInputError] = useState("");

  const { user, isPending: userPending } = useUser();
  const isCustomer = user?.role === "customer";
  const kyc = useKycStatus(isCustomer);
  const canSearch = !isCustomer || kyc.canTrack;

  const { result, isLoading, error } = useSearchShipment(canSearch ? ref : "");

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const typed = value.trim();
    if (normalise(typed).length < 6) {
      setInputError(
        "Enter a full booking, B/L or container number (at least 6 letters or digits).",
      );
      return;
    }
    setInputError("");
    update({ ref: typed });
  };

  // Wait to know who's looking, so a customer never sees the search first
  if (userPending || (isCustomer && kyc.isPending))
    return (
      <div className="flex items-center justify-center gap-2 p-10 text-slate-500">
        <SmallLoader /> Loading…
      </div>
    );

  if (!canSearch) return <LockedTrackTrace />;

  const bookingsPath = isCustomer
    ? "/app/customer/bookings"
    : "/app/admin/bookings";
  const notFound = error?.error?.statusCode === 404;

  return (
    <div className="@container">
      <motion.div {...stagger(0)} className="mb-5">
        <h1 className="text-2xl font-bold text-slate-900">Track & Trace</h1>
        <p className="mt-1 max-w-xl text-slate-500">
          Follow a Maersk shipment with its booking, B/L or container number.
          All times are local to each port.
        </p>
      </motion.div>

      <motion.form
        {...stagger(1)}
        onSubmit={onSubmit}
        role="search"
        className="mb-6 max-w-2xl"
        noValidate
      >
        <label
          htmlFor="track-ref"
          className="mb-1.5 block text-sm font-semibold text-slate-700"
        >
          Booking, B/L or container number
        </label>
        <div className="small-tablet:flex-row flex flex-col gap-2">
          <div className="group relative min-w-0 flex-1">
            <Search
              aria-hidden="true"
              className="group-focus-within:text-brand pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 transition-colors"
            />
            <input
              id="track-ref"
              type="text"
              inputMode="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="e.g. MRKU1234567"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                if (inputError) setInputError("");
              }}
              aria-invalid={!!inputError}
              aria-describedby="track-ref-hint"
              className="focus:border-brand h-11 w-full rounded-xl border border-slate-200 bg-white pr-4 pl-11 text-[0.9375rem] text-slate-900 uppercase transition-[border-color,box-shadow] duration-150 outline-none placeholder:text-slate-400 placeholder:normal-case hover:border-slate-300 focus:shadow-[0_0_0_3px_rgb(30_144_255/0.15)] aria-[invalid=true]:border-red-400"
            />
          </div>
          <Button
            type="submit"
            icon={Radar}
            isLoading={isLoading}
            disabled={isLoading}
            className="h-11 rounded-xl px-5 text-sm font-semibold"
          >
            Track
          </Button>
        </div>
        <p
          id="track-ref-hint"
          className={
            inputError
              ? "mt-2 text-sm text-red-600"
              : "mt-2 text-sm text-slate-500"
          }
        >
          {inputError ||
            "Only Maersk shipments booked through Freight Afford can be tracked here. Our booking numbers (FA-2026-…) work too."}
        </p>
      </motion.form>

      <motion.div {...stagger(2)} aria-live="polite">
        {!ref ? null : isLoading ? (
          <div
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5"
            aria-label="Loading tracking events"
          >
            <div className="h-6 w-48 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none" />
            <div className="h-20 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none" />
            <div className="h-32 animate-pulse rounded-xl bg-slate-100 motion-reduce:animate-none" />
          </div>
        ) : error ? (
          notFound ? (
            <div className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-5">
              <SearchX
                aria-hidden="true"
                className="mt-0.5 h-5 w-5 shrink-0 text-slate-400"
              />
              <div className="min-w-0">
                <p className="font-display font-bold break-words text-slate-900">
                  Nothing found for {ref.toUpperCase()}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {error.message ??
                    "We couldn't find a shipment with that number."}
                </p>
              </div>
            </div>
          ) : (
            <p className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">
              {error.message ??
                "Live tracking is unavailable right now. Try again in a minute."}
            </p>
          )
        ) : result ? (
          <section
            aria-labelledby="track-result-title"
            className="rounded-2xl border border-slate-200 bg-white p-5 @xl:p-6"
          >
            <div className="@container">
              <div className="mb-6 flex flex-col gap-3 @2xl:flex-row @2xl:items-start @2xl:justify-between">
                <div className="min-w-0">
                  <h2
                    id="track-result-title"
                    className="flex flex-wrap items-center gap-2.5 text-base font-bold text-slate-900"
                  >
                    <Radar aria-hidden="true" className="text-brand h-5 w-5" />
                    <span className="break-all tabular-nums">
                      {result.reference ?? ref.toUpperCase()}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                      Maersk
                    </span>
                  </h2>
                  {result.booking && (
                    <p className="mt-1 text-sm text-slate-500">
                      Booking{" "}
                      <span className="font-medium text-slate-700 tabular-nums">
                        {result.booking.bookingNumber}
                      </span>
                    </p>
                  )}
                </div>
                {result.booking && (
                  <Link
                    to={`${bookingsPath}/${result.booking.id}`}
                    className="text-brand inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold hover:underline"
                  >
                    Open booking
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                )}
              </div>
              <TrackingEvents events={result.events} />
            </div>
          </section>
        ) : null}
      </motion.div>
    </div>
  );
};

export default TrackTrace;
