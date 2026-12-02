import { useQuery } from "@tanstack/react-query";
import {
  getBookingTrackingEventsApi,
  searchShipmentApi,
} from "../services/api/tracking";

export const useGetBookingTrackingEvents = (bookingId: string) => {
  const { data, isPending, error } = useQuery({
    queryKey: ["trackingEvent", bookingId],
    queryFn: () => getBookingTrackingEventsApi(bookingId),
    enabled: !!bookingId,
  });

  return { events: data, isPending, error };
};

// Track & Trace search. Maersk's tracking quota is unpublished, so results
// are kept 30 minutes with no retries or focus refetches.
export const useSearchShipment = (ref: string) => {
  const { data, isFetching, error } = useQuery({
    queryKey: ["shipmentSearch", ref],
    queryFn: () => searchShipmentApi(ref),
    enabled: !!ref,
    staleTime: 30 * 60 * 1000,
    retry: false,
    refetchOnWindowFocus: false,
  });

  return {
    result: data,
    isLoading: !!ref && isFetching && !data,
    error: error as {
      message?: string;
      error?: { statusCode?: number };
    } | null,
  };
};
