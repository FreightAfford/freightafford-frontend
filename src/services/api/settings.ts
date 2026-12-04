import { AxiosError } from "axios";
import { apiClient } from "../configurations/apiConfig";

export type BankAccount = {
  bankName: string;
  accountName: string;
  accountNumber: string;
  currency: "NGN" | "USD";
};

export type BillingSettings = {
  bankAccounts: BankAccount[];
  updatedAt: string | null;
  updatedBy: { fullname?: string } | null;
};

export const getBillingSettingsApi = async (): Promise<BillingSettings> => {
  try {
    const response = await apiClient.get("/settings/billing");
    return response.data.data;
  } catch (error) {
    if (error instanceof AxiosError) throw error.response?.data;
    throw error;
  }
};

export type ExchangeRateQuote = {
  rate: number; // naira per US dollar
  rateDate: string;
  source: string;
  stale: boolean; // provider unreachable; last saved rate
};

export const getExchangeRateApi = async (): Promise<ExchangeRateQuote> => {
  try {
    const response = await apiClient.get("/settings/exchange-rate");
    return response.data.data;
  } catch (error) {
    if (error instanceof AxiosError) throw error.response?.data;
    throw error;
  }
};

export const updateBillingSettingsApi = async (data: {
  bankAccounts: BankAccount[];
}) => {
  try {
    const response = await apiClient.put("/settings/billing", data);
    return response.data;
  } catch (error) {
    if (error instanceof AxiosError) throw error.response?.data;
    throw error;
  }
};
