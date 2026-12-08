import { ArrowLeft, Package } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import EmptyState from "../../../components/EmptyState";
import ErrorState from "../../../components/ErrorState";
import Modal from "../../../components/Modal";
import FreightRequestForm from "../../../components/app/FreightRequestForm";
import RateDetailView from "../../../components/app/rates/RateDetailView";
import RatesAccess from "../../../components/app/rates/RatesAccess";
import ListSkeleton from "../../../components/app/schedule/ListSkeleton";
import { RATE_SEARCH, useRateLookup } from "../../../hooks/useRateLookup";
import type { Rate } from "../../../services/api/rate";
import { stagger } from "../../../utils/motion";
import { rateSizeLabel, toPortLocation } from "../../../utils/rates";

// One contract rate on its own page: every charge, free time, remarks, and
// a quote request. Opened from the search with the same URL fields (from,
// to, month, commodity, size, qty), so the link can be shared or reloaded.
const RateViewPage = () => {
  const {
    params,
    update,
    inMonth,
    size,
    containers,
    commodity,
    commoditiesPending,
    ready,
    search,
    group,
    hasSize,
    askedOtherSize,
  } = useRateLookup();
  const [quoting, setQuoting] = useState<{
    rate: Rate;
    containers: number;
  } | null>(null);
  const backToSearch = `${RATE_SEARCH}?${params.toString()}`;

  // Start at the top. The dashboard scrolls its own container, not the
  // window, so the search's scroll position would carry over; an instant
  // jump also stops the search's smooth scroll toward its result.
  const topRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let el = topRef.current?.parentElement ?? null;
    while (el && !/(auto|scroll)/.test(getComputedStyle(el).overflowY))
      el = el.parentElement;
    (el ?? window).scrollTo({ top: 0, behavior: "instant" });
  }, []);

  const back = (
    <Link
      to={backToSearch}
      className="text-brand focus-visible:ring-brand/40 -ml-1 inline-flex items-center gap-1.5 rounded-md px-1 text-sm font-semibold outline-none hover:underline focus-visible:ring-2"
    >
      <ArrowLeft aria-hidden="true" className="h-4 w-4" />
      Back to search
    </Link>
  );

  const notFound = (title: string, description: string) => (
    <div className="rounded-2xl border border-slate-200 bg-white">
      <EmptyState
        icon={<Package className="text-brand h-10 w-10" />}
        title={title}
        description={description}
        action={back}
      />
    </div>
  );

  let content;
  if (
    commoditiesPending ||
    (ready && (search.isPending || search.isRefetching))
  )
    content = (
      <div className="rounded-2xl border border-slate-200 bg-white">
        <ListSkeleton label="Loading the rate" />
      </div>
    );
  else if (!ready)
    content = notFound(
      "This link doesn't name a whole rate",
      "Go back to the search and choose the lane, commodity and container size.",
    );
  else if (search.error)
    content = (
      <div className="rounded-2xl border border-slate-200 bg-white">
        <ErrorState
          resource="rate"
          error={search.error}
          onRetry={() => search.refetch()}
          isRetrying={search.isFetching}
        />
      </div>
    );
  else if (!group || !hasSize)
    content = notFound(
      `No ${rateSizeLabel(size!)} rate for ${commodity!.name.toLowerCase()} ${inMonth}`,
      "It may have ended. Go back to the search to ask us for one.",
    );
  else
    content = (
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
    );

  return (
    // Room at the bottom so the chat button never covers the last action.
    <div ref={topRef} className="pb-20">
      <motion.div {...stagger(0)} className="mb-4">
        {back}
        <h1 className="sr-only">Contract rate</h1>
      </motion.div>

      <motion.section {...stagger(1)} className="@container">
        {content}
      </motion.section>

      <Modal
        isOpen={!!quoting}
        title="New freight request"
        size="lg"
        onClose={() => setQuoting(null)}
      >
        {quoting && (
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
        )}
      </Modal>
    </div>
  );
};

const RateView = () => (
  <RatesAccess>
    <RateViewPage />
  </RatesAccess>
);

export default RateView;
