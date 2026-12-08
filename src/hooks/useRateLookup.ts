import { useSearchParams } from "react-router";
import { RATE_CONTAINER_VALUES } from "../data/rates";
import type { PortLocation } from "../services/api/location";
import type { PricedCommodity, RateGroup } from "../services/api/rate";
import {
  monthLabel,
  sameCommodity,
  thisMonth,
  toPortLocation,
} from "../utils/rates";
import { useRateCommodities, useSearchRates } from "./useRateService";

// One contract-rate lookup, shared by the search and the rate page: what
// the customer chose (all in the URL: from, to, month, commodity, size,
// qty, so a reload or a shared link shows the same thing), and the rate
// for it.

// Ports travel as a code plus "City, Country", so a reload or Back shows
// the same ports without another lookup.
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

export const portName = (loc: PortLocation) =>
  loc.country ? `${loc.city}, ${loc.country}` : loc.city;

// A commodity travels as its Maersk code, or its name when its rates have
// none.
export const commodityKey = (c: PricedCommodity) => c.code ?? c.name;

// A group's commodity, with the Maersk code its rates carry, if any.
const groupCommodity = (g: RateGroup): PricedCommodity => ({
  name: g.commodity,
  code: g.rates.find((r) => r.commodityCode)?.commodityCode,
});

export const useRateLookup = () => {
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

  const samePort =
    !!origin && !!destination && origin.code === destination.code;
  const ready = !!origin && !!destination && !samePort && !!commodity && !!size;

  const search = useSearchRates({
    origin: origin?.code,
    destination: ready ? destination.code : "",
    month: laterMonth,
    q: commodity?.name,
    limit: 50,
  });

  // The rates for the commodity searched, and the size among them
  const group =
    ready && !search.isRefetching
      ? (search.groups.find((g) =>
          sameCommodity(groupCommodity(g), commodity),
        ) ?? null)
      : null;
  const pricedSizes = RATE_CONTAINER_VALUES.filter((s) =>
    group?.rates.some((r) => r.containerSize === s),
  );
  const hasSize = !!size && pricedSizes.includes(size);
  // Their open requests for this commodity on the lane: one for this size
  // (or any size), and one for a size the rate doesn't have
  const asked = commodity
    ? search.requests.filter((r) => sameCommodity(r.commodity, commodity))
    : [];
  const askedThisSize =
    asked.find((r) => !r.containerSize || r.containerSize === size) ?? null;
  const askedOtherSize =
    asked.find(
      (r) => !r.containerSize || !pricedSizes.includes(r.containerSize),
    ) ?? null;

  return {
    params,
    update,
    origin,
    destination,
    current,
    month,
    laterMonth,
    inMonth,
    size,
    containers,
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
    askedOtherSize,
  };
};

// A rate's own page; the search opens it with the same URL fields.
export const RATE_PAGE = "/app/customer/rates/view";
export const RATE_SEARCH = "/app/customer/rates";
