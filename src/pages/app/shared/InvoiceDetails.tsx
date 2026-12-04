import {
  AlertCircle,
  CalendarDays,
  CheckCircle,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  File,
  Hourglass,
  Landmark,
  Mail,
  Receipt,
  Ship,
  User,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import moment from "moment";
import { useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import AccountNumber from "../../../components/app/AccountNumber";
import {
  BackLink,
  MetaItem,
  PageHeader,
  Panel,
  Row,
} from "../../../components/app/details/DetailParts";
import StatusBadge from "../../../components/app/StatusBadge";
import SubmitPaymentProofForm from "../../../components/app/SubmitPaymentProofForm";
import Button from "../../../components/Button";
import ErrorState from "../../../components/ErrorState";
import Modal from "../../../components/Modal";
import SmallLoader from "../../../components/SmallLoader";
import { useUser } from "../../../hooks/useAuthService";
import { useConfirm } from "../../../hooks/useConfirm";
import {
  useGetInvoice,
  useVerifyPayment,
} from "../../../hooks/useInvoiceService";
import cn from "../../../utils/cn";
import { INVOICE_CONTACT_EMAIL } from "../../../utils/contact";
import { initials } from "../../../utils/format";

const day = (value?: string) =>
  value ? moment(value).format("D MMM YYYY") : "—";
const twoDp = (value?: number) =>
  typeof value === "number"
    ? value.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    : "—";
const titleCase = (s?: string) =>
  (s ?? "").replace(/\b\w/g, (c) => c.toUpperCase());

type BankAccount = {
  bankName: string;
  accountName: string;
  accountNumber: string;
  currency: string;
};

type Tone = "info" | "warning" | "success" | "danger";
const TONES: Record<Tone, string> = {
  info: "border-sky-200 bg-sky-50 text-sky-900 [&_svg]:text-sky-600",
  warning: "border-amber-200 bg-amber-50 text-amber-900 [&_svg]:text-amber-600",
  success: "border-green-200 bg-green-50 text-green-900 [&_svg]:text-green-600",
  danger: "border-rose-200 bg-rose-50 text-rose-900 [&_svg]:text-rose-600",
};

// What the invoice is waiting on, in a line or two, for whoever is looking.
const StatusBanner = ({
  tone,
  icon: Icon,
  title,
  children,
}: {
  tone: Tone;
  icon: LucideIcon;
  title: string;
  children: ReactNode;
}) => (
  <div className={cn("mb-6 flex gap-3 rounded-2xl border p-4", TONES[tone])}>
    <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
    <div className="min-w-0">
      <p className="font-semibold">{title}</p>
      <div className="mt-0.5 text-sm opacity-90">{children}</div>
    </div>
  </div>
);

const InvoiceDetails = () => {
  const { user } = useUser();
  const { id } = useParams();
  const navigate = useNavigate();
  const { invoice, error, isPending } = useGetInvoice(id!);
  const { verify, isPending: isVerifying } = useVerifyPayment();
  const [isAction, setIsAction] = useState<"approve" | "reject">("approve");
  const [isSubmitProofModalOpen, setIsSubmitProofModalOpen] = useState(false);
  const { confirm, ConfirmDialog } = useConfirm();

  if (isPending) return <SmallLoader />;

  if (error)
    return <ErrorState resource="this invoice" error={error} showBack />;

  const isAdmin = user.role !== "customer";
  const isCommission = invoice.kind === "commission";
  const customer = invoice.customer ?? {};
  const customerName =
    customer.companyName || customer.fullname || "the customer";
  const usd = `$${twoDp(invoice.amount)}`;
  const ngn = isCommission ? `NGN ${twoDp(invoice.amountNgn)}` : undefined;
  const daysLeft = moment(invoice.dueDate)
    .startOf("day")
    .diff(moment().startOf("day"), "days");
  // Commission is due as soon as the shipment sails, so only uploaded
  // invoices have a due date to show or run late against.
  const hasDueDate = !isCommission && !!invoice.dueDate;
  const overdue = hasDueDate && invoice.status === "pending" && daysLeft < 0;

  const amounts = (
    <dl className="space-y-1 text-sm">
      <div className="flex justify-between gap-4">
        <dt className="text-slate-500">Amount</dt>
        <dd className="font-medium text-slate-900 tabular-nums">
          {usd}
          {ngn && ` · ${ngn}`}
        </dd>
      </div>
      <div className="flex justify-between gap-4">
        <dt className="text-slate-500">Reference given</dt>
        <dd className="font-medium break-all text-slate-900">
          {invoice.paymentReference || "None"}
        </dd>
      </div>
    </dl>
  );

  // Paying or rejecting emails the customer and can't be undone, so each
  // asks first.
  const review = async (action: "approve" | "reject") => {
    const ok = await confirm(
      action === "approve"
        ? {
            title: "Mark this invoice as paid?",
            message: (
              <>
                Only confirm once the money for{" "}
                <span className="font-semibold text-slate-900">
                  {invoice.invoiceNumber}
                </span>{" "}
                has arrived. We&apos;ll email{" "}
                <span className="capitalize">{customerName}</span> that
                it&apos;s paid.
              </>
            ),
            details: amounts,
            confirmText: "Mark as paid",
            variant: "success",
            icon: CheckCircle,
          }
        : {
            title: "Reject this payment?",
            message: (
              <>
                We&apos;ll email{" "}
                <span className="capitalize">{customerName}</span> that the
                payment for{" "}
                <span className="font-semibold text-slate-900">
                  {invoice.invoiceNumber}
                </span>{" "}
                was rejected. They can then submit new proof.
              </>
            ),
            details: amounts,
            confirmText: "Reject payment",
            variant: "danger",
            icon: X,
          },
    );
    if (!ok) return;
    setIsAction(action);
    verify({ invoiceId: invoice._id, action });
  };

  const amountDue = ngn ?? usd;
  const banner = (() => {
    switch (invoice.status) {
      case "pending":
        return isAdmin ? (
          <StatusBanner
            tone={overdue ? "danger" : "warning"}
            icon={overdue ? AlertCircle : Clock}
            title={
              overdue
                ? `Overdue by ${-daysLeft} ${-daysLeft === 1 ? "day" : "days"}`
                : "Waiting for the customer's payment"
            }
          >
            {hasDueDate && `Due ${day(invoice.dueDate)}. `}You can confirm it
            once they submit payment proof.
          </StatusBanner>
        ) : (
          <StatusBanner
            tone={overdue ? "danger" : "warning"}
            icon={overdue ? AlertCircle : Wallet}
            title={
              overdue
                ? `Payment overdue since ${day(invoice.dueDate)}`
                : "Your payment is due."
            }
          >
            {isCommission
              ? "Transfer to the account below, quoting the invoice number, then submit your payment proof."
              : "Once you've paid, submit your payment proof here."}
          </StatusBanner>
        );
      case "awaiting_verification":
        return isAdmin ? (
          <StatusBanner
            tone="info"
            icon={Hourglass}
            title="Payment proof to review"
          >
            Check reference{" "}
            <span className="font-semibold">
              {invoice.paymentReference || "—"}
            </span>{" "}
            and the document against your account, then mark the invoice as paid
            or reject the payment.
          </StatusBanner>
        ) : (
          <StatusBanner
            tone="info"
            icon={Hourglass}
            title="Payment proof received, under review"
          >
            We&apos;re checking your payment and will email you once it&apos;s
            confirmed.
          </StatusBanner>
        );
      case "paid":
        return (
          <StatusBanner tone="success" icon={CheckCircle2} title="Paid">
            {invoice.paidAt
              ? `Payment confirmed on ${moment(invoice.paidAt).format("D MMM YYYY, h:mm A")}.`
              : "Payment confirmed."}
          </StatusBanner>
        );
      case "rejected":
        return (
          <StatusBanner
            tone="danger"
            icon={AlertCircle}
            title="Payment rejected"
          >
            {isAdmin ? (
              "The customer was told by email and can submit new proof."
            ) : (
              <>
                We couldn&apos;t confirm your payment. Check the transfer and
                submit new proof, or contact us at{" "}
                <a
                  href={`mailto:${INVOICE_CONTACT_EMAIL}`}
                  className="font-semibold underline"
                >
                  {INVOICE_CONTACT_EMAIL}
                </a>
                .
              </>
            )}
          </StatusBanner>
        );
      default:
        return null;
    }
  })();

  const route =
    invoice.originPort && invoice.destinationPort
      ? `${titleCase(invoice.originPort)} → ${titleCase(invoice.destinationPort)}`
      : undefined;
  const carrierNo =
    invoice.carrierBookingNumber || invoice.booking?.carrierBookingNumber;

  return (
    <div className="@container">
      <BackLink label="Back to invoices" onClick={() => navigate(-1)} />

      <PageHeader
        kicker={isCommission ? "Commission invoice" : "Invoice"}
        title={invoice.invoiceNumber}
        badge={<StatusBadge status={invoice.status} />}
        meta={
          <>
            <MetaItem icon={CalendarDays}>
              Issued {day(invoice.createdAt)}
            </MetaItem>
            {hasDueDate && (
              <MetaItem icon={Clock}>Due {day(invoice.dueDate)}</MetaItem>
            )}
            {invoice.booking?.bookingNumber && (
              <MetaItem icon={Ship}>{invoice.booking.bookingNumber}</MetaItem>
            )}
          </>
        }
        actions={
          <>
            {invoice.documentUrl && (
              <Button
                icon={Download}
                variant="outline"
                className="rounded-xl"
                onClick={() => window.open(invoice.documentUrl, "_blank")}
              >
                Download PDF
              </Button>
            )}
            {!isAdmin &&
              (invoice.status === "pending" ||
                invoice.status === "rejected") && (
                <Button
                  icon={File}
                  className="rounded-xl"
                  onClick={() => setIsSubmitProofModalOpen(true)}
                >
                  Submit payment proof
                </Button>
              )}
            {isAdmin && invoice.status === "awaiting_verification" && (
              <>
                <Button
                  icon={X}
                  variant="outline"
                  className="rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50"
                  isLoading={isAction === "reject" && isVerifying}
                  disabled={isVerifying}
                  onClick={() => review("reject")}
                >
                  Reject payment
                </Button>
                <Button
                  icon={CheckCircle}
                  className="rounded-xl"
                  isLoading={isAction === "approve" && isVerifying}
                  disabled={isVerifying}
                  onClick={() => review("approve")}
                >
                  Mark as paid
                </Button>
              </>
            )}
          </>
        }
      />

      {banner}

      <div className="grid grid-cols-1 gap-6 @4xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="grid min-w-0 content-start gap-6">
          <Panel title="Amount due" icon={Receipt} index={1}>
            <div className="bg-brand/5 ring-brand/10 rounded-xl p-4 ring-1">
              <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                {amountDue}
              </p>
              {ngn && (
                <p className="mt-1 text-sm text-slate-500">
                  {usd} commission, converted at the rate below
                </p>
              )}
            </div>
            <div className="mt-4 space-y-3">
              <Row
                label={isCommission ? "Agreed commission" : "Amount"}
                value={`${usd} USD`}
              />
              {isCommission && invoice.exchangeRate && (
                <Row
                  label="Exchange rate"
                  value={`NGN ${twoDp(invoice.exchangeRate.rate)} per $1 (${day(invoice.exchangeRate.rateDate)})`}
                />
              )}
              {hasDueDate && (
                <Row
                  label="Due date"
                  value={
                    <span className={cn(overdue && "text-rose-600")}>
                      {day(invoice.dueDate)}
                    </span>
                  }
                />
              )}
            </div>
          </Panel>

          {isCommission && !!invoice.bankAccounts?.length && (
            <Panel title="Pay to" icon={Landmark} index={2}>
              <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
                {invoice.bankAccounts.map((account: BankAccount) => (
                  <li
                    key={`${account.currency}-${account.accountNumber}`}
                    className="flex flex-col gap-2 p-4 @xl:flex-row @xl:items-center @xl:justify-between @xl:gap-6"
                  >
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-semibold text-slate-900">
                        <span className="truncate">{account.bankName}</span>
                        <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-slate-600">
                          {account.currency}
                        </span>
                      </p>
                      <p className="mt-0.5 text-sm break-words text-slate-500">
                        {account.accountName}
                      </p>
                    </div>
                    <AccountNumber value={account.accountNumber} />
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-slate-600">
                Payment reference:{" "}
                <span className="font-semibold text-slate-900">
                  {invoice.invoiceNumber}
                </span>
              </p>
            </Panel>
          )}

          {(invoice.paymentReference || invoice.paymentProofUrl) && (
            <Panel title="Payment" icon={Wallet} index={3}>
              <div className="space-y-3">
                <Row
                  label="Customer's reference"
                  value={
                    <span className="break-all">
                      {invoice.paymentReference || "—"}
                    </span>
                  }
                />
                {invoice.paidAt && (
                  <Row
                    label="Confirmed"
                    value={moment(invoice.paidAt).format("D MMM YYYY, h:mm A")}
                  />
                )}
              </div>
              {invoice.paymentProofUrl && (
                <Button
                  icon={ExternalLink}
                  variant="outline"
                  className="mt-4 h-10 w-full rounded-xl font-semibold @xl:w-auto"
                  onClick={() => window.open(invoice.paymentProofUrl, "_blank")}
                >
                  View payment proof
                </Button>
              )}
            </Panel>
          )}
        </div>

        <aside
          className={cn(
            "grid content-start gap-6",
            // Two panels for staff sit side by side until the page splits.
            isAdmin && "@2xl:grid-cols-2 @4xl:grid-cols-1",
          )}
        >
          <Panel title="Shipment" icon={Ship} index={2}>
            <div className="space-y-3">
              <Row
                label="Booking"
                value={invoice.booking?.bookingNumber ?? "—"}
              />
              {carrierNo && <Row label="Carrier booking" value={carrierNo} />}
              {(invoice.shippingLine || invoice.booking?.shippingLine) && (
                <Row
                  label="Shipping line"
                  value={invoice.shippingLine || invoice.booking?.shippingLine}
                />
              )}
              {invoice.vessel && <Row label="Vessel" value={invoice.vessel} />}
              {route && <Row label="Route" value={route} />}
              {isCommission && invoice.shipmentStatus && (
                <Row
                  label="Status when issued"
                  value={
                    <span className="capitalize">
                      {invoice.shipmentStatus.replace(/_/g, " ")}
                    </span>
                  }
                />
              )}
              {invoice.booking?.status && (
                <Row
                  label="Status now"
                  value={
                    <StatusBadge
                      status={
                        invoice.booking.status === "awaiting_confirmation"
                          ? "pending"
                          : invoice.booking.status
                      }
                    />
                  }
                />
              )}
            </div>
            {invoice.booking?._id && (
              <Button
                icon={Ship}
                variant="outline"
                className="mt-4 h-10 w-full rounded-xl font-semibold"
                onClick={() =>
                  navigate(`/app/${user.role}/bookings/${invoice.booking._id}`)
                }
              >
                View booking
              </Button>
            )}
          </Panel>

          {isAdmin && (
            <Panel title="Customer" icon={User} index={3}>
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="bg-harbour font-display flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white"
                >
                  {initials(customer.companyName || customer.fullname)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900 capitalize">
                    {customer.companyName || customer.fullname || "Unknown"}
                  </p>
                  {customer.companyName && customer.fullname && (
                    <p className="truncate text-sm text-slate-500 capitalize">
                      {customer.fullname}
                    </p>
                  )}
                </div>
              </div>
              {customer.email && (
                <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                  <Mail
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-slate-400"
                  />
                  <span className="truncate">{customer.email}</span>
                </p>
              )}
            </Panel>
          )}
        </aside>
      </div>

      <Modal
        isOpen={isSubmitProofModalOpen}
        onClose={() => setIsSubmitProofModalOpen(false)}
        title="Submit Payment Proof"
      >
        <SubmitPaymentProofForm
          invoice={{
            invoiceId: invoice._id,
            invoiceNumber: invoice.invoiceNumber,
          }}
          onCancel={() => setIsSubmitProofModalOpen(false)}
        />
      </Modal>
      {ConfirmDialog}
    </div>
  );
};
export default InvoiceDetails;
