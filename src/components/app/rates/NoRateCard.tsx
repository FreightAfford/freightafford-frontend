import {
  BellRing,
  CheckCircle2,
  Container,
  NotebookPen,
  SearchX,
} from "lucide-react";
import moment from "moment";
import { useState, type ReactNode } from "react";
import type { RateContainerSize } from "../../../data/rates";
import { useRequestRate } from "../../../hooks/useRateService";
import type {
  PricedCommodity,
  RatePort,
  RateRequest,
} from "../../../services/api/rate";
import { portLabel, rateSizeLabel } from "../../../utils/rates";
import Button from "../../Button";
import Select from "../../Select";
import Textarea from "../../Textarea";

const ANY = "any";

interface NoRateCardProps {
  origin: RatePort;
  destination: RatePort;
  // The commodity searched for, or of the rate on screen: one we price.
  commodity: PricedCommodity;
  // The size searched for. When given, it's the one asked about.
  size?: RateContainerSize;
  // Without a size: the ones the customer can choose from (any of them,
  // or one), e.g. the sizes the rate on screen doesn't have.
  sizes?: readonly RateContainerSize[];
  // Their open request for this commodity, from the search.
  request: RateRequest | null;
  // A slim prompt under an existing rate, rather than the whole card.
  compact?: boolean;
  prompt?: ReactNode;
}

// When there's no contract rate for a commodity (or a size of it) on a
// lane: say so, and let the customer ask for one. Admin is notified only
// when they click.
const NoRateCard = ({
  origin,
  destination,
  commodity,
  size,
  sizes = [],
  request,
  compact,
  prompt,
}: NoRateCardProps) => {
  const { requestRate, isPending } = useRequestRate();
  const [expanded, setExpanded] = useState(!compact);
  // The only size missing, else any size
  const [chosen, setChosen] = useState<string>(
    sizes.length === 1 ? sizes[0] : ANY,
  );
  const [note, setNote] = useState("");
  const lane = `${portLabel(origin)} to ${portLabel(destination)}`;
  const what = commodity.name.toLowerCase();

  // Already asked: show where it stands instead of the form.
  if (request)
    return (
      <div className="border-kelp/30 bg-kelp/5 flex items-start gap-3 rounded-2xl border p-4 @xl:p-5">
        <CheckCircle2
          aria-hidden="true"
          className="text-kelp mt-0.5 h-5 w-5 shrink-0"
        />
        <div className="min-w-0 text-sm">
          <p className="font-semibold text-slate-900">
            You asked for a rate on{" "}
            {moment(request.createdAt).format("D MMM YYYY")}
          </p>
          <p className="mt-0.5 text-slate-700">
            {request.commodity.name},{" "}
            {request.containerSize
              ? rateSizeLabel(request.containerSize)
              : "any container size"}
          </p>
          <p className="mt-0.5 text-slate-600">
            Our team has been notified and will email you when the rate is
            ready.
          </p>
        </div>
      </div>
    );

  const submit = () =>
    requestRate({
      origin,
      destination,
      commodity: commodity.code
        ? { code: commodity.code, name: commodity.name }
        : { name: commodity.name },
      containerSize:
        size ?? (chosen === ANY ? undefined : (chosen as RateContainerSize)),
      note: note.trim() || undefined,
    });

  const form = (
    <div className="grid gap-4">
      {!size && sizes.length > 0 && (
        <div className="@xl:max-w-xs">
          <Select
            label="Container size"
            icon={Container}
            options={[
              ...(sizes.length > 1 ? [{ value: ANY, label: "Any size" }] : []),
              ...sizes.map((s) => ({ value: s, label: rateSizeLabel(s) })),
            ]}
            value={chosen}
            onChange={setChosen}
            disabled={isPending}
          />
        </div>
      )}
      <Textarea
        label="Note for our team"
        optional
        icon={NotebookPen}
        rows={2}
        maxLength={500}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        disabled={isPending}
        placeholder="Volume or timing, e.g. 4 containers a month from January"
      />
      <div>
        <Button
          icon={BellRing}
          onClick={submit}
          isLoading={isPending}
          className="h-11 rounded-xl px-5 font-semibold"
        >
          Ask for a rate
        </Button>
      </div>
    </div>
  );

  if (compact)
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-4 @xl:p-5">
        <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
          <p className="text-sm text-slate-600">{prompt}</p>
          {!expanded && (
            <Button
              variant="outline"
              icon={BellRing}
              onClick={() => setExpanded(true)}
              className="h-10 shrink-0 self-start rounded-xl font-semibold @xl:self-auto"
            >
              Ask for a rate
            </Button>
          )}
        </div>
        {expanded && <div className="mt-4">{form}</div>}
      </div>
    );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm @xl:p-7">
      <div className="flex items-start gap-4">
        <span
          aria-hidden="true"
          className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 @md:flex"
        >
          <SearchX className="text-brand h-6 w-6" />
        </span>
        <div className="min-w-0">
          <h3 className="text-lg font-bold text-slate-900">
            {size
              ? `No ${rateSizeLabel(size)} rate for ${what} yet`
              : `No rate for ${what} yet`}
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            We don't have a contract rate from {lane} for {what}
            {size ? ` in a ${rateSizeLabel(size)}` : ""}. Ask for one and our
            team will be notified to price it for you.
          </p>
        </div>
      </div>
      <div className="mt-5">{form}</div>
    </div>
  );
};

export default NoRateCard;
