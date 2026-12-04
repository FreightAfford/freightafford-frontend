import { Plus, Ship } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import StatusBadge from "../../../components/app/StatusBadge";
import { Table, TableCell, TableRow } from "../../../components/app/Table";
import {
  InvoiceAmountCell,
  InvoiceBookingCell,
  InvoiceRefCell,
} from "../../../components/app/TableCells";
import Button from "../../../components/Button";
import EmptyState from "../../../components/EmptyState";
import ErrorState from "../../../components/ErrorState";
import SmallLoader from "../../../components/SmallLoader";
import { useGetInvoicesByCustomer } from "../../../hooks/useInvoiceService";
import { stagger } from "../../../utils/motion";

const CustomerInvoices = () => {
  const navigate = useNavigate();
  const { invoices, isPending, error, refetch, isRefetching } =
    useGetInvoicesByCustomer();

  if (error)
    return (
      <ErrorState
        resource="your invoices"
        error={error}
        onRetry={() => refetch()}
      />
    );

  const hasInvoices = invoices?.length > 0;

  return (
    <>
      {(isPending || hasInvoices) && (
        <>
          <motion.div {...stagger(0)} className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">
              Invoices{hasInvoices ? ` (${invoices.length})` : ""}
            </h1>
            <p className="mt-1 text-slate-500">
              Your invoices, what's due and how to pay.
            </p>
          </motion.div>

          <motion.div
            {...stagger(1)}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            <Table headers={["Invoice", "Booking", "Status", "Amount"]}>
              {!isPending &&
                !isRefetching &&
                invoices.map((invoice: any) => (
                  <TableRow
                    key={invoice._id}
                    onClick={() =>
                      navigate(`/app/customer/invoices/${invoice._id}`)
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
                      <InvoiceAmountCell invoice={invoice} />
                    </TableCell>
                  </TableRow>
                ))}
            </Table>

            {(isPending || isRefetching) && (
              <div className="bg-white p-10">
                <div className="flex items-center justify-center gap-2 text-slate-500">
                  <SmallLoader /> {isPending ? "Loading..." : "Refreshing..."}
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}

      {!isPending && !hasInvoices && (
        <EmptyState
          icon={<Ship className="text-brand h-10 w-10" />}
          title="No Invoices Yet"
          description="Your commission invoice arrives here, and by email, when your shipment sails."
          action={
            <Button
              icon={Plus}
              onClick={() => navigate("/app/customer/requests")}
              className="flex items-center gap-2"
            >
              Create Request
            </Button>
          }
        />
      )}
    </>
  );
};

export default CustomerInvoices;
