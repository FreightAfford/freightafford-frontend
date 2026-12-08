import { ArrowRight, CalendarDays, Container, Package } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import ErrorState from "../../../components/ErrorState";
import Select from "../../../components/Select";
import PortPair from "../../../components/app/PortPair";
import NoRateCard from "../../../components/app/rates/NoRateCard";
import RatesAccess from "../../../components/app/rates/RatesAccess";
import ListSkeleton from "../../../components/app/schedule/ListSkeleton";
import { RATE_CONTAINER_VALUES } from "../../../data/rates";
import {
  commodityKey,
  portName,
  RATE_PAGE,
  useRateLookup,
} from "../../../hooks/useRateLookup";
import { useGetRateLanes } from "../../../hooks/useRateService";
import type { PortLocation } from "../../../services/api/location";
import { stagger } from "../../../utils/motion";
import {
  formatAmount,
  formatValidity,
  monthLabel,
  rateSizeLabel,
  toRatePort,
} from "../../../utils/rates";

// The search, for verified customers: where from, where to, the month, the
// commodity and the container size. When the customer's choice finds a
// rate, its own page opens (RateView); when there's none, they can ask for
// one here. Everything lives in the URL, so a reload, a shared link or
// coming Back shows the same search.
const RateFinder = () => {
  const {
    params,
    update,
    origin,
    destination,
    current,
    month,
    laterMonth,
    inMonth,
    size,
    commodities,
    commoditiesPending,
    commodity,
    samePort,
    ready,
    search,
    group,
    pricedSizes,
    hasSize,
    askedThisSize,
  } = useRateLookup();
  const navigate = useNavigate();
  const resultsRef = useRef<HTMLElement>(null);
  const ratePage = `${RATE_PAGE}?${params.toString()}`;

  // Set when the customer changes a field, so finding a rate opens its
  // page. Coming Back to a finished search doesn't, or Back would bounce.
  const justChose = useRef(false);
  const choose = (changes: Record<string, string | number | null>) => {
    justChose.current = true;
    update(changes);
  };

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
    choose(changes);
  };

  const found = !!group && hasSize;
  useEffect(() => {
    if (found && justChose.current) {
      justChose.current = false;
      navigate(ratePage);
    }
  }, [found, ratePage, navigate]);

  // Before the search is complete, only the months that have rates are needed.
  const { months: laneMonths } = useGetRateLanes(!ready, laterMonth);
  const {
    months: searchMonths,
    isPending,
    isFetching,
    isRefetching,
    error,
  } = search;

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

  // For the summary when coming back to a rate: its first period in the
  // month and that period's basic freight
  const rate = group?.rates.find((r) => r.containerSize === size);
  const basic = rate?.charges.find((c) => c.code === "BAS");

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
              onChange={(next) => choose({ commodity: next, qty: null })}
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
            onChange={(next) => choose({ size: next })}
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
              choose({ month: next === current ? null : next })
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

      {ready && origin && destination && commodity && size && (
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
                onRetry={() => search.refetch()}
                isRetrying={isFetching}
              />
            </div>
          ) : found && rate ? (
            // Back from the rate's page: a short summary and the way back in
            <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm @2xl:flex-row @2xl:items-center @2xl:justify-between">
              <div className="min-w-0">
                <p className="font-semibold break-words text-slate-900">
                  {group.commodity}
                </p>
                <p className="mt-0.5 text-sm text-slate-500">
                  {origin.city} to {destination.city} · {rateSizeLabel(size)}
                </p>
                <p className="mt-2 text-sm text-slate-700">
                  {basic && (
                    <>
                      Basic freight{" "}
                      <span className="font-display font-bold text-slate-900 tabular-nums">
                        {formatAmount(basic.amount, basic.currency)}
                      </span>{" "}
                      ·{" "}
                    </>
                  )}
                  {formatValidity(rate.validFrom, rate.validTo)}
                </p>
              </div>
              <Link
                to={ratePage}
                className="bg-brand focus-visible:ring-brand/40 inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl px-5 font-semibold text-white outline-none hover:opacity-90 focus-visible:ring-2 @2xl:self-auto"
              >
                View full rate
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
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
                      onClick={() => choose({ size: s })}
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
    </div>
  );
};

const CustomerRates = () => (
  <RatesAccess>
    <RateFinder />
  </RatesAccess>
);

export default CustomerRates;
