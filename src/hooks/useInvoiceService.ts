import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  getAllInvoices,
  getInvoiceApi,
  getInvoiceByBookingApi,
  type InvoiceKind,
  getInvoicesByCustomer,
  submitPaymentProofApi,
  uploadInvoiceApi,
  verifyPaymentApi,
} from "../services/api/invoice";

export const useUploadInvoice = (bookingId: string) => {
  const queryClient = useQueryClient();
  const { mutate: uploadInvoice, isPending } = useMutation({
    mutationFn: uploadInvoiceApi,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["invoice", bookingId] });
      toast.success(res.message);
    },
    onError: (err) => toast.error(err.message),
  });

  return { uploadInvoice, isPending };
};

export const useGetInvoice = (invoiceId: string) => {
  const {
    data: invoice,
    isPending,
    error,
  } = useQuery({
    queryKey: ["invoice", invoiceId],
    queryFn: () => getInvoiceApi(invoiceId),
    enabled: !!invoiceId,
  });

  return { invoice, isPending, error };
};

export const useGetInvoiceByBooking = (
  bookingId: string,
  kind: InvoiceKind = "manual",
) => {
  const {
    data: invoice,
    isPending,
    error,
  } = useQuery({
    queryKey: ["invoice", bookingId, kind],
    queryFn: () => getInvoiceByBookingApi(bookingId, kind),
    enabled: !!bookingId,
    // No invoice yet comes back as a 404; that's an answer, not a failure.
    retry: false,
  });

  return { invoice, isPending, error };
};

export const useGetInvoicesByCustomer = () => {
  const {
    data: invoices,
    isPending,
    error,
    refetch,
    isRefetching,
  } = useQuery({ queryKey: ["invoices"], queryFn: getInvoicesByCustomer });

  return { invoices, isPending, error, refetch, isRefetching };
};

export const useGetAllInvoices = () => {
  const {
    data: invoices,
    isPending,
    error,
    refetch,
    isRefetching,
  } = useQuery({ queryKey: ["invoices"], queryFn: getAllInvoices });

  return { invoices, isPending, error, refetch, isRefetching };
};

export const useSubmitProofPayment = () => {
  const queryClient = useQueryClient();

  const { mutate: submitProof, isPending } = useMutation({
    mutationFn: submitPaymentProofApi,
    onSuccess: (res) => {
      // Invoice pages are keyed by invoice id, booking pages by booking id.
      queryClient.invalidateQueries({ queryKey: ["invoice"] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast.success(res.message);
    },
    onError: (err) => toast.error(err.message),
  });

  return { submitProof, isPending };
};

export const useVerifyPayment = () => {
  const queryClient = useQueryClient();
  const { mutate: verify, isPending } = useMutation({
    mutationFn: verifyPaymentApi,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["invoice"] });
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      toast.success(res.message);
    },
    onError: (err) => toast.error(err.message),
  });

  return { verify, isPending };
};
