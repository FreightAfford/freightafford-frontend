import { Eye, Ship } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import BankDetailsCard from "../../../components/app/BankDetailsCard";
import StatusBadge from "../../../components/app/StatusBadge";
import { Table, TableCell, TableRow } from "../../../components/app/Table";
import {
  InvoiceAmountCell,
  InvoiceBookingCell,
  InvoiceRefCell,
  StackedCell,
} from "../../../components/app/TableCells";
import Button from "../../../components/Button";
import EmptyState from "../../../components/EmptyState";
import ErrorState from "../../../components/ErrorState";
import SmallLoader from "../../../components/SmallLoader";
import { useGetAllInvoices } from "../../../hooks/useInvoiceService";
import { stagger } from "../../../utils/motion";

const AdminInvoices = () => {
  const navigate = useNavigate();
  const { invoices, isPending, error, refetch, isRefetching } =
    useGetAllInvoices();

  if (error)
    return (
      <ErrorState resource="invoices" error={error} onRetry={() => refetch()} />
    );

  const hasInvoices = invoices?.length > 0;

  return (
    <>
      <motion.div {...stagger(0)} className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Invoices Management{hasInvoices ? ` (${invoices.length})` : ""}
        </h1>
        <p className="mt-1 text-slate-500">
          Track invoices and confirm customer payments.
        </p>
      </motion.div>

      {(isPending || hasInvoices) && (
        <motion.div
          {...stagger(1)}
          className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <Table
            headers={["Invoice", "Booking", "Status", "Customer", "Amount"]}
          >
            {!isPending &&
              !isRefetching &&
              invoices.map((invoice: any) => {
                const customer =
                  invoice.customer?.companyName || invoice.customer?.fullname;

                return (
                  <TableRow
                    key={invoice._id}
                    onClick={() =>
                      navigate(`/app/admin/invoices/${invoice._id}`)
                    }
                  >
                    <TableCell>
                      <InvoiceRefCell invoice={invoice} />
                    </TableCell>
                    <TableCell>
                      <InvoiceBookingCell invoice={invoice} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={invoice.status} />
                    </TableCell>
                    <TableCell>
                      <StackedCell
                        primary={customer ?? "—"}
                        secondary={
                          invoice.customer?.companyName
                            ? invoice.customer?.fullname
                            : undefined
                        }
                        primaryClassName="capitalize"
                        className="[&_p]:capitalize"
                        title={customer}
                      />
                    </TableCell>
                    <TableCell>
                      <InvoiceAmountCell invoice={invoice} />
                    </TableCell>
                  </TableRow>
                );
              })}
          </Table>

          {(isPending || isRefetching) && (
            <div className="bg-white p-10">
              <div className="flex items-center justify-center gap-2 text-slate-500">
                <SmallLoader /> {isPending ? "Loading..." : "Refreshing..."}
              </div>
            </div>
          )}
        </motion.div>
      )}

      {!isPending && !hasInvoices && (
        <div className="mb-8">
          <EmptyState
            icon={<Ship className="text-brand h-10 w-10" />}
            title="No Invoices Yet"
            description="Commission invoices appear here when a shipment sails. You can also upload an invoice from a booking."
            action={
              <Button
                icon={Eye}
                className="flex items-center gap-2"
                onClick={() => navigate("/app/admin/bookings")}
              >
                See Bookings
              </Button>
            }
          />
        </div>
      )}

      <motion.div {...stagger(2)}>
        <BankDetailsCard canEdit />
      </motion.div>
    </>
  );
};
export default AdminInvoices;
