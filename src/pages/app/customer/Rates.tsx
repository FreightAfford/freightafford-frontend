import { CalendarDays, Container, Package } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Navigate, useSearchParams } from "react-router";
import ErrorState from "../../../components/ErrorState";
import Modal from "../../../components/Modal";
import Select from "../../../components/Select";
import SmallLoader from "../../../components/SmallLoader";
import FreightRequestForm from "../../../components/app/FreightRequestForm";
import PortPair from "../../../components/app/PortPair";
import LockedRates from "../../../components/app/rates/LockedRates";
import NoRateCard from "../../../components/app/rates/NoRateCard";
import RateDetailView from "../../../components/app/rates/RateDetailView";
import ListSkeleton from "../../../components/app/schedule/ListSkeleton";
import { RATE_CONTAINER_VALUES } from "../../../data/rates";
import { useUser } from "../../../hooks/useAuthService";
import { useKycStatus } from "../../../hooks/useKycService";
import {
  useGetRateLanes,
  useRateCommodities,
  useSearchRates,
} from "../../../hooks/useRateService";
import type { PortLocation } from "../../../services/api/location";
import type {
  PricedCommodity,
  Rate,
  RateGroup,
} from "../../../services/api/rate";
import { stagger } from "../../../utils/motion";
import {
  isPremiumCustomer,
  monthLabel,
  rateSizeLabel,
  sameCommodity,
  thisMonth,
  toPortLocation,
  toRatePort,
} from "../../../utils/rates";

// Ports travel in the URL as a code plus "City, Country", so a reload or
// Back shows the same ports without another lookup.
const portFromUrl = (code: string | null, name: string | null) => {
  if (!code || !/^[A-Z]{2}[A-Z2-9]{3}$/.test(code)) return null;
  const label = name ?? code;
  const cut = label.lastIndexOf(", ");
  return toPortLocation({
    code,
    city: cut > 0 ? label.slice(0, cut) : label,
    country: cut > 0 ? label.slice(cut + 2) : "",
  });
};

const portName = (loc: PortLocation) =>
  loc.country ? `${loc.city}, ${loc.country}` : loc.city;

// A commodity travels in the URL as its Maersk code, or its name when its
// rates have none.
const commodityKey = (c: PricedCommodity) => c.code ?? c.name;

// A group's commodity, with the Maersk code its rates carry, if any.
const groupCommodity = (g: RateGroup): PricedCommodity => ({
  name: g.commodity,
  code: g.rates.find((r) => r.commodityCode)?.commodityCode,
});

// Search and result, for verified customers: where from, where to, the
// month, the commodity and the container size, then that rate (or a way
// to ask for one). Everything that shapes the view lives in the URL (from,
// to, month, commodity, size, qty), so a reload, a shared link or coming
// Back shows the same place.
const RateFinder = () => {
  const [params, setParams] = useSearchParams();
  const origin = portFromUrl(params.get("from"), params.get("fromName"));
  const destination = portFromUrl(params.get("to"), params.get("toName"));
  // The month looked at: this one unless the URL names a later one. Only a
  // later month goes to the API (and into the URL).
  const current = thisMonth();
  const monthParam = params.get("month") ?? "";
  const month =
    /^\d{4}-(0[1-9]|1[0-2])$/.test(monthParam) && monthParam > current
      ? monthParam
      : current;
  const laterMonth = month === current ? undefined : month;
  const inMonth = laterMonth ? `in ${monthLabel(month)}` : "this month";
  const sizeParam = params.get("size");
  const size = RATE_CONTAINER_VALUES.find((s) => s === sizeParam) ?? null;
  const qtyParam = Number(params.get("qty"));
  const containers =
    Number.isInteger(qtyParam) && qtyParam >= 1 && qtyParam <= 50
      ? qtyParam
      : 1;

  // Only commodities we price can be chosen
  const { commodities, isPending: commoditiesPending } = useRateCommodities();
  const commodityParam = params.get("commodity") ?? "";
  const commodity =
    commodities.find((c) => commodityKey(c) === commodityParam) ?? null;

  // Writes changes into the URL, replacing the entry; empty values (and a
  // count of one) drop out.
  const update = (changes: Record<string, string | number | null>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [key, value] of Object.entries(changes)) {
          const str = value === null ? "" : `${value}`;
          if (!str || (key === "qty" && str === "1")) next.delete(key);
          else next.set(key, str);
        }
        return next;
      },
      { replace: true },
    );

  const [quoting, setQuoting] = useState<{
    rate: Rate;
    containers: number;
  } | null>(null);
  const resultsRef = useRef<HTMLElement>(null);

  const samePort =
    !!origin && !!destination && origin.code === destination.code;
  const ready = !!origin && !!destination && !samePort && !!commodity && !!size;

  const changeLane = (next: {
    origin?: PortLocation | null;
    destination?: PortLocation | null;
  }) => {
    const changes: Record<string, string | null> = { qty: null };
    if ("origin" in next) {
      changes.from = next.origin?.code ?? null;
      changes.fromName = next.origin ? portName(next.origin) : null;
    }
    if ("destination" in next) {
      changes.to = next.destination?.code ?? null;
      changes.toName = next.destination ? portName(next.destination) : null;
    }
    update(changes);
  };

  // Before the search is complete, only the months that have rates are needed.
  const { months: laneMonths } = useGetRateLanes(!ready, laterMonth);
  const {
    groups,
    months: searchMonths,
    requests,
    isPending,
    isFetching,
    isRefetching,
    error,
    refetch,
  } = useSearchRates({
    origin: origin?.code,
    destination: ready ? destination.code : "",
    month: laterMonth,
    q: commodity?.name,
    limit: 50,
  });

  // The rates for the commodity searched, and the size among them
  const group =
    ready && !isRefetching
      ? (groups.find((g) => sameCommodity(groupCommodity(g), commodity)) ??
        null)
      : null;
  const pricedSizes = RATE_CONTAINER_VALUES.filter((s) =>
    group?.rates.some((r) => r.containerSize === s),
  );
  const hasSize = !!size && pricedSizes.includes(size);
  // Their open requests for this commodity on the lane: one for this size
  // (or any size), and one for a size the rate doesn't have
  const asked = commodity
    ? requests.filter((r) => sameCommodity(r.commodity, commodity))
    : [];
  const askedThisSize =
    asked.find((r) => !r.containerSize || r.containerSize === size) ?? null;
  const askedOtherSize =
    asked.find(
      (r) => !r.containerSize || !pricedSizes.includes(r.containerSize),
    ) ?? null;

  // This month, then the later months with rates (for the lane once the
  // search is complete), always including the month being looked at.
  const monthsShown = [
    ...new Set([current, ...(ready ? searchMonths : laneMonths), month]),
  ].sort();
  const monthsKnown = ready ? !isFetching && searchMonths.length > 0 : false;
  useEffect(() => {
    // A new lane may have no rates in the chosen month: back to this month
    if (monthsKnown && laterMonth && !searchMonths.includes(laterMonth))
      update({ month: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthsKnown, laterMonth, searchMonths.join()]);

  // Show the result once the search is complete
  useEffect(() => {
    if (ready)
      requestAnimationFrame(() =>
        resultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        }),
      );
  }, [ready]);

  const missing = [
    !origin && "where from",
    !destination && "where to",
    !commodity && "the commodity",
    !size && "the container size",
  ].filter(Boolean) as string[];

  return (
    // Room at the bottom so the chat button never covers the last action.
    <div className="pb-20">
      <motion.div {...stagger(0)} className="mb-5">
        <h1 className="text-2xl font-bold text-slate-900">Contract rates</h1>
        <p className="mt-1 max-w-2xl text-slate-500">
          Our Maersk contract rates, with every charge listed. Choose the lane,
          what you're shipping and the container size.
        </p>
      </motion.div>

      {/* The search: lane, then commodity, size and month */}
      <motion.div
        {...stagger(1)}
        className="@container mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm @xl:p-5"
      >
        <PortPair
          id="rate-lane"
          originPlaceholder="Search a city or port, e.g. Apapa"
          destinationPlaceholder="Search a city or port, e.g. Antwerp"
          origin={origin}
          destination={destination}
          onOriginChange={(loc) => changeLane({ origin: loc })}
          onDestinationChange={(loc) => changeLane({ destination: loc })}
          destinationError={samePort}
          error={samePort ? "Choose two different ports" : undefined}
        />
        <div className="mt-3 grid grid-cols-1 gap-3 @xl:grid-cols-2">
          <div className="@xl:col-span-2">
            <Select
              icon={Package}
              label="Commodity"
              placeholder={
                commoditiesPending
                  ? "Loading commodities…"
                  : "Choose a commodity"
              }
              value={commodity ? commodityKey(commodity) : ""}
              onChange={(next) => update({ commodity: next, qty: null })}
              options={commodities.map((c) => ({
                value: commodityKey(c),
                label: c.name,
              }))}
              disabled={commoditiesPending}
            />
          </div>
          <Select
            icon={Container}
            label="Container size"
            placeholder="Choose a size"
            value={size ?? ""}
            onChange={(next) => update({ size: next })}
            options={RATE_CONTAINER_VALUES.map((s) => ({
              value: s,
              label: rateSizeLabel(s),
            }))}
          />
          <Select
            icon={CalendarDays}
            label="Month"
            value={month}
            onChange={(next) =>
              update({ month: next === current ? null : next })
            }
            options={monthsShown.map((m) => ({
              value: m,
              label:
                m === current ? `${monthLabel(m)} (this month)` : monthLabel(m),
            }))}
          />
        </div>
        {!ready && !samePort && missing.length > 0 && (
          <p className="mt-3 text-sm text-slate-500">
            Choose{" "}
            {missing.length > 1
              ? `${missing.slice(0, -1).join(", ")} and ${missing.at(-1)}`
              : missing[0]}{" "}
            to see the rate.
          </p>
        )}
      </motion.div>

      {ready && (
        <motion.section
          {...stagger(2)}
          ref={resultsRef}
          aria-label="Contract rate"
          className="@container scroll-mt-20"
        >
          {isPending || isRefetching ? (
            <div className="rounded-2xl border border-slate-200 bg-white">
              <ListSkeleton label="Loading rates" />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-slate-200 bg-white">
              <ErrorState
                resource="rates"
                error={error}
                onRetry={() => refetch()}
                isRetrying={isFetching}
              />
            </div>
          ) : group && hasSize ? (
            <RateDetailView
              key={group.key}
              group={group}
              request={askedOtherSize}
              size={size}
              onSizeChange={(next) => update({ size: next })}
              containers={containers}
              onContainersChange={(next) => update({ qty: next })}
              onRequestQuote={(rate, count) =>
                setQuoting({ rate, containers: count })
              }
            />
          ) : (
            <div className="space-y-3">
              <NoRateCard
                key={`${origin.code}-${destination.code}-${commodityKey(commodity)}-${size}`}
                origin={toRatePort(origin)}
                destination={toRatePort(destination)}
                commodity={commodity}
                size={size}
                request={askedThisSize}
              />
              {/* Priced in other sizes: one click to see them */}
              {pricedSizes.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                  <span>
                    We have {commodity.name.toLowerCase()} {inMonth} in:
                  </span>
                  {pricedSizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => update({ size: s })}
                      className="text-brand focus-visible:ring-brand/40 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold outline-none hover:border-slate-300 focus-visible:ring-2"
                    >
                      {rateSizeLabel(s)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.section>
      )}

      <Modal
        isOpen={!!quoting}
        title="New freight request"
        size="lg"
        onClose={() => setQuoting(null)}
      >
        {quoting && (
          <>
            <FreightRequestForm
              key={quoting.rate._id}
              onCancel={() => setQuoting(null)}
              initial={{
                origin: toPortLocation(quoting.rate.origin),
                destination: toPortLocation(quoting.rate.destination),
                containerSize: quoting.rate.containerSize,
                containerQuantity: quoting.containers,
                rate: quoting.rate,
              }}
            />
          </>
        )}
      </Modal>
    </div>
  );
};

// Contract rates: staff always see them; commission customers once their
// business is verified; premium customers never (the API checks the same).
const CustomerRates = () => {
  const { user, isPending: userPending } = useUser();
  const isCustomer = user?.role === "customer";
  const premium = isPremiumCustomer(user);
  const { status, isPending: kycPending } = useKycStatus(
    isCustomer && !premium,
  );

  if (premium) return <Navigate to="/app/customer" replace />;

  if (userPending || (isCustomer && kycPending))
    return (
      <div className="flex items-center justify-center gap-2 p-10 text-slate-500">
        <SmallLoader /> Loading…
      </div>
    );

  if (isCustomer && status !== "approved") return <LockedRates />;

  return <RateFinder />;
};

export default CustomerRates;
