import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  getBillingSettingsApi,
  getExchangeRateApi,
  updateBillingSettingsApi,
} from "../services/api/settings";

export const useGetBillingSettings = () => {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["settings", "billing"],
    queryFn: getBillingSettingsApi,
  });

  return { billing: data, isPending, error, refetch };
};

export const useGetExchangeRate = () => {
  const { data, isPending, error } = useQuery({
    queryKey: ["settings", "exchange-rate"],
    queryFn: getExchangeRateApi,
    // The provider publishes once a day; the server caches it too.
    staleTime: 30 * 60 * 1000,
    retry: false,
  });

  return { exchangeRate: data, isPending, error };
};

export const useUpdateBillingSettings = () => {
  const queryClient = useQueryClient();
  const { mutate: updateBilling, isPending } = useMutation({
    mutationFn: updateBillingSettingsApi,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["settings", "billing"] });
      toast.success(res.message);
    },
    onError: (err) => toast.error(err.message),
  });

  return { updateBilling, isPending };
};
