import { AxiosError } from "axios";
import { apiClient } from "../configurations/apiConfig";
import type { MaerskTracking } from "./booking";

export const getBookingTrackingEventsApi = async (bookingId: string) => {
  try {
    const response = await apiClient.get(`/tracking/bookings/${bookingId}`);
    return response.data.data;
  } catch (error) {
    if (error instanceof AxiosError) throw error.response?.data;
    if (error instanceof Error) throw error.message;
  }
};

export interface ShipmentSearchResult extends Omit<
  MaerskTracking,
  "bookingStatus"
> {
  // Only for the booking's owner and staff; anyone else sees just the events
  booking: { id: string; bookingNumber: string; status: string } | null;
}

// Track & Trace: any shipment on our Maersk account, by booking, B/L or
// container number. Errors carry the server's message and status code.
export const searchShipmentApi = async (
  ref: string,
): Promise<ShipmentSearchResult> => {
  try {
    const response = await apiClient.get("/tracking/search", {
      params: { ref },
    });
    return response.data.data;
  } catch (error) {
    if (error instanceof AxiosError) throw error.response?.data;
    if (error instanceof Error) throw error.message;
    throw error;
  }
};
