import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  acceptFreightRequestApi,
  acceptFreightRequestBatchApi,
  counterFreightRequestApi,
  createFreightRequestApi,
  getAllFreightRequestApi,
  getFreightRequestApi,
  getMyFreightRequestApi,
  rejectFreightRequestApi,
  respondToCounterApi,
} from "../services/api/freight";
import type { FreightRequestFormValues } from "../validations/freightValidation";

export const useCreateFreightRequest = () => {
  const queryClient = useQueryClient();

  const { mutate: createRequest, isPending } = useMutation({
    mutationFn: ({
      data,
      quantity,
    }: {
      data: FreightRequestFormValues;
      quantity: number;
    }) => createFreightRequestApi(data, quantity),
    onSuccess: (res) => {
      toast.success(res.message);

      queryClient.invalidateQueries({ queryKey: ["freightRequests"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return { createRequest, isPending };
};

export const useGetMyFreightRequests = (params: any) => {
  const { data, isPending, error, isRefetching, refetch } = useQuery({
    queryKey: ["freightRequests", params],
    queryFn: () => getMyFreightRequestApi(params),
  });

  return {
    requests: data?.data ?? [],
    total: data?.total ?? 0,
    totalAll: data?.totalAll ?? 0,
    isPending,
    error,
    isRefetching,
    refetch,
  };
};

export const useGetAllFreightRequests = (params?: any) => {
  const { data, isPending, error, refetch, isRefetching } = useQuery({
    queryKey: ["adminFreightRequests", params],
    queryFn: () => getAllFreightRequestApi(params),
  });

  return {
    requests: data?.data ?? [],
    total: data?.total ?? 0,
    totalAll: data?.totalAll ?? 0,
    isPending,
    error,
    refetch,
    isRefetching,
  };
};

export const useGetFreightRequest = (id: string) => {
  const { data, isPending, error } = useQuery({
    queryKey: ["freightRequest", id],
    queryFn: () => getFreightRequestApi(id),
    enabled: !!id,
  });

  return { request: data, isPending, error };
};

export const useCounterFreightRequest = (id: string) => {
  const queryClient = useQueryClient();

  const { mutate: counterRequest, isPending } = useMutation({
    mutationFn: counterFreightRequestApi,
    onSuccess: () => {
      toast.success("Counter offer sent successfully!");

      queryClient.invalidateQueries({ queryKey: ["adminFreightRequests"] });
      queryClient.invalidateQueries({ queryKey: ["freightRequest", id] });
    },
    onError: (err) =>
      toast.error(err.message || "Unable to send counter offer"),
  });

  return { counterRequest, isPending };
};

export const useRejectFreightRequest = (id: string) => {
  const queryClient = useQueryClient();

  const { mutate: rejectRequest, isPending } = useMutation({
    mutationFn: rejectFreightRequestApi,
    onSuccess: () => {
      toast.success("Rejected freight request successfully!");

      queryClient.invalidateQueries({ queryKey: ["adminFreightRequests"] });
      queryClient.invalidateQueries({ queryKey: ["freightRequest", id] });
    },
    onError: (err) =>
      toast.error(err.message || "Unable to reject freight request"),
  });

  return { rejectRequest, isPending };
};

export const useRespondToCounter = (id: string) => {
  const queryClient = useQueryClient();

  const { mutate: respondToCounter, isPending } = useMutation({
    mutationFn: respondToCounterApi,
    onSuccess: () => {
      toast.success("Response submitted successfully");

      queryClient.invalidateQueries({ queryKey: ["freightRequest", id] });
      queryClient.invalidateQueries({ queryKey: ["adminFreightRequests"] });
    },
    onError: (err) => toast.error(err.message || "Unable to submit response"),
  });

  return { respondToCounter, isPending };
};

export const useAcceptFreightRequest = (id: string) => {
  const queryClient = useQueryClient();

  const { mutate: acceptFreight, isPending } = useMutation({
    mutationFn: acceptFreightRequestApi,
    onSuccess: (res) => {
      // Accepted either way; the email to the customer may not have gone.
      if (res?.emailSent === false)
        toast.warning(
          "Freight request accepted, but the email to the customer failed to send.",
        );
      else toast.success("Freight request accepted");

      queryClient.invalidateQueries({ queryKey: ["freightRequest", id] });
      queryClient.invalidateQueries({ queryKey: ["adminFreightRequests"] });
    },
    onError: (err) => toast.error(err.message || "Unable to accept request"),
  });

  return { acceptFreight, isPending };
};

export const useAcceptFreightRequestBatch = () => {
  const queryClient = useQueryClient();

  const { mutate: acceptBatch, isPending } = useMutation({
    mutationFn: acceptFreightRequestBatchApi,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ["adminFreightRequests"] });
    },
    onError: (err) => toast.error(err.message),
  });

  return { acceptBatch, isPending };
};
