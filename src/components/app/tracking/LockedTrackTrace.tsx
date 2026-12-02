import { Check, Ship } from "lucide-react";
import cn from "../../../utils/cn";
import LockedFeature, { LockedBadge } from "../LockedFeature";

const BENEFITS = [
  "Track by booking, B/L or container number",
  "See where your cargo is now, straight from Maersk",
  "Every departure and arrival in the port's own time",
];

const STOPS = [
  { label: "Gated in", date: "12 Oct", done: true },
  { label: "Departed", date: "15 Oct", done: true },
  { label: "Arrived", date: "Est. 17 Nov", now: true },
];

// A sample journey, dimmed, so customers see what's waiting for them
const JourneyPreview = () => (
  <div
    aria-hidden="true"
    className="relative rounded-xl border border-slate-200 bg-slate-50 p-4 select-none"
  >
    <div className="pointer-events-none opacity-60 blur-[0.5px]">
      <p className="font-display font-bold text-slate-900">
        At sea on Maersk Kensington, after leaving Shanghai.
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Expected at Apapa around 17 Nov
      </p>
      <ol className="mt-4 space-y-3">
        {STOPS.map((stop) => (
          <li key={stop.label} className="flex items-center gap-3">
            <span
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full text-white",
                stop.now ? "bg-brand" : "bg-kelp",
              )}
            >
              {stop.now ? (
                <Ship className="h-3 w-3" />
              ) : (
                <Check className="h-3 w-3" strokeWidth={3} />
              )}
            </span>
            <span className="text-sm font-semibold text-slate-800">
              {stop.label}
            </span>
            <span className="ml-auto text-xs text-slate-500">{stop.date}</span>
          </li>
        ))}
      </ol>
    </div>
    <LockedBadge />
  </div>
);

// What an unverified customer sees on Track & Trace.
const LockedTrackTrace = () => (
  <LockedFeature
    title="Track & Trace"
    description="Verify your business to track Maersk shipments by booking, B/L or container number."
    reviewingDescription="Your business verification is being reviewed. You'll be able to track Maersk shipments once it's approved."
    headline="Know where your cargo is, without asking"
    benefits={BENEFITS}
    preview={<JourneyPreview />}
  />
);

export default LockedTrackTrace;
