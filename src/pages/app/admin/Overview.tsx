import {
  ArrowRight,
  FilePen,
  FileSearch,
  ShieldCheck,
  Ship,
  Users,
} from "lucide-react";
import moment from "moment";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import StatsCard from "../../../components/app/StatsCard";
import StatusBadge from "../../../components/app/StatusBadge";
import { Table, TableCell, TableRow } from "../../../components/app/Table";
import {
  BookingRefCell,
  DateCell,
  RouteCell,
  SailingCell,
  StackedCell,
} from "../../../components/app/TableCells";
import ErrorState from "../../../components/ErrorState";
import SmallLoader from "../../../components/SmallLoader";
import { useGetAllBookings } from "../../../hooks/useBookingService";
import { useGetAllFreightRequests } from "../../../hooks/useFreightService";
import { useGetAdminOverview } from "../../../hooks/usePipelineService";
import { containersLabel } from "../../../utils/format";
import { stagger } from "../../../utils/motion";

// The newest five, as the full lists would show them first.
const LATEST = { page: 1, limit: 5, sort: "-createdAt" };

type HasCustomer = {
  customer?: { companyName?: string; fullname?: string };
  customerName?: string;
};

type Route = {
  originPort?: string;
  originPortCode?: string;
  destinationPort?: string;
  destinationPortCode?: string;
};

// The fields these two tables read from the list endpoints.
type RequestRow = HasCustomer &
  Route & {
    _id: string;
    createdAt: string;
    customerEmail?: string;
    containerQuantity: number;
    containerSize: string;
    commodity?: string;
    status: string;
  };

type BookingRow = HasCustomer & {
  _id: string;
  bookingNumber: string;
  customerEmail?: string;
  freightRequest?: Route;
  status: string;
};

const customerOf = (item: HasCustomer) =>
  item.customer?.companyName || item.customer?.fullname || item.customerName;

// A titled card holding one short table, with a link to the full list.
const LatestPanel = ({
  index,
  title,
  to,
  isPending,
  isEmpty,
  emptyText,
  children,
}: {
  index: number;
  title: string;
  to: string;
  isPending: boolean;
  isEmpty: boolean;
  emptyText: string;
  children: ReactNode;
}) => (
  <motion.section
    {...stagger(index)}
    aria-label={title}
    className="min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
  >
    <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
      <h2 className="font-bold text-slate-900">{title}</h2>
      <Link
        to={to}
        className="text-brand inline-flex shrink-0 items-center gap-1 text-sm font-semibold hover:underline"
      >
        View all <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </div>
    {isPending ? (
      <div className="flex items-center justify-center gap-2 p-8 text-slate-500">
        <SmallLoader /> Loading…
      </div>
    ) : isEmpty ? (
      <p className="p-8 text-center text-slate-500">{emptyText}</p>
    ) : (
      children
    )}
  </motion.section>
);

const AdminOverview = () => {
  const navigate = useNavigate();
  const { data, error, isPending, refetch, isRefetching } =
    useGetAdminOverview();
  const latestRequests = useGetAllFreightRequests(LATEST);
  const latestBookings = useGetAllBookings(LATEST);

  if (isPending || isRefetching) return <SmallLoader />;

  if (error)
    return (
      <ErrorState
        resource="the overview"
        error={error}
        onRetry={() => refetch()}
      />
    );

  const requests = latestRequests.requests as RequestRow[];
  const bookings = latestBookings.bookings as BookingRow[];

  return (
    <div className="pb-20">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">System Overview</h1>
        <p className="mt-1 text-slate-500">
          Global logistics monitoring and management.
        </p>
      </div>

      {/* Stats Grid */}
      {data && (
        <div className="max-medium-desktop:grid-cols-2 max-medium-mobile:grid-cols-1 mb-6 grid grid-cols-4 gap-4">
          <StatsCard
            index={0}
            to="/app/admin/users"
            title="Total Users"
            value={data.totalUsers || 0}
            icon={Users}
          />
          <StatsCard
            index={1}
            to="/app/admin/requests"
            title="Active Requests"
            value={data.totalRequests || 0}
            icon={FileSearch}
            trend={
              data.pendingRequests
                ? {
                    value: `${data.pendingRequests} pending reviews`,
                    isPositive: false,
                  }
                : undefined
            }
          />
          <StatsCard
            index={2}
            to="/app/admin/bookings"
            title="Total Bookings"
            value={data.totalBookings || 0}
            icon={Ship}
          />
          <StatsCard
            index={3}
            to="/app/admin/verifications"
            title="Verified Businesses"
            value={data.verifiedUsers || 0}
            icon={ShieldCheck}
            trend={
              data.pendingVerifications
                ? {
                    value: `${data.pendingVerifications} pending review`,
                    isPositive: false,
                  }
                : undefined
            }
          />
        </div>
      )}

      {/* Verifications sent back to customers, waiting on their changes */}
      {data?.changesRequested > 0 && (
        <motion.div
          {...stagger(4)}
          role="status"
          className="border-ochre/40 bg-ochre/10 mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border px-4 py-3"
        >
          <span className="bg-ochre/20 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#9a6a0c]">
            <FilePen aria-hidden="true" className="h-[18px] w-[18px]" />
          </span>
          <p className="min-w-0 flex-1 text-sm text-slate-700">
            <span className="font-semibold text-slate-900">
              {data.changesRequested}{" "}
              {data.changesRequested === 1
                ? "verification is"
                : "verifications are"}{" "}
              waiting on customer changes.
            </span>{" "}
            They come back to review once the customer resubmits.
          </p>
          <Link
            to="/app/admin/verifications?queue=changes_requested"
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[#9a6a0c] hover:underline"
          >
            View <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </motion.div>
      )}

      <div className="space-y-6">
        <LatestPanel
          index={5}
          title="Latest freight requests"
          to="/app/admin/requests"
          isPending={latestRequests.isPending}
          isEmpty={requests.length === 0}
          emptyText="No freight requests yet."
        >
          <Table
            headers={["Submitted", "Customer", "Route", "Containers", "Status"]}
          >
            {requests.map((request) => (
              <TableRow
                key={request._id}
                onClick={() => navigate(`/app/admin/requests/${request._id}`)}
              >
                <TableCell>
                  <DateCell
                    date={request.createdAt}
                    secondary={moment(request.createdAt).fromNow()}
                  />
                </TableCell>
                <TableCell>
                  <StackedCell
                    primary={customerOf(request)}
                    secondary={request.customerEmail}
                    primaryClassName="capitalize"
                    title={`${customerOf(request)} · ${request.customerEmail}`}
                  />
                </TableCell>
                <TableCell>
                  <RouteCell {...request} />
                </TableCell>
                <TableCell>
                  <StackedCell
                    primary={containersLabel(
                      request.containerQuantity,
                      request.containerSize,
                    )}
                    secondary={
                      <span className="capitalize">{request.commodity}</span>
                    }
                    title={request.commodity}
                  />
                </TableCell>
                <TableCell>
                  <StatusBadge status={request.status} />
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </LatestPanel>

        <LatestPanel
          index={6}
          title="Latest bookings"
          to="/app/admin/bookings"
          isPending={latestBookings.isPending}
          isEmpty={bookings.length === 0}
          emptyText="No bookings yet."
        >
          <Table
            headers={[
              "Booking",
              "Customer",
              "Route",
              "Sailing / ETA",
              "Status",
            ]}
          >
            {bookings.map((booking) => (
              <TableRow
                key={booking._id}
                onClick={() => navigate(`/app/admin/bookings/${booking._id}`)}
              >
                <TableCell>
                  <BookingRefCell booking={booking} />
                </TableCell>
                <TableCell>
                  <StackedCell
                    primary={customerOf(booking)}
                    secondary={booking.customerEmail}
                    primaryClassName="capitalize"
                    title={`${customerOf(booking)} · ${booking.customerEmail}`}
                  />
                </TableCell>
                <TableCell>
                  <RouteCell {...booking.freightRequest} />
                </TableCell>
                <TableCell>
                  <SailingCell booking={booking} />
                </TableCell>
                <TableCell>
                  <StatusBadge
                    status={
                      booking.status === "awaiting_confirmation"
                        ? "pending"
                        : booking.status
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </Table>
        </LatestPanel>
      </div>
    </div>
  );
};
export default AdminOverview;
