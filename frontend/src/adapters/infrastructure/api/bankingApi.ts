import apiClient from './axiosClient';
import type { BankRecord } from '../../../core/domain/Route';

interface BankRecordsResponse {
  entries: BankRecord[];
  totalAvailable: number;
}

interface BankActionResult {
  entryId?: string;
  shipId: string;
  year: number;
  amountBanked?: number;
  availableBalance?: number;
  cbBefore?: number;
  applied?: number;
  cbAfter?: number;
}

export const bankingApi = {
  getRecords: async (shipId: string, year: number) => {
    const res = await apiClient.get<{ success: boolean; data: BankRecordsResponse }>(
      '/banking/records', { params: { shipId, year } }
    );
    return res.data.data;
  },

  bank: async (shipId: string, year: number, amount: number) => {
    const res = await apiClient.post<{ success: boolean; data: BankActionResult }>(
      '/banking/bank', { shipId, year, amount }
    );
    return res.data.data;
  },

  apply: async (shipId: string, year: number, amount: number) => {
    const res = await apiClient.post<{ success: boolean; data: BankActionResult }>(
      '/banking/apply', { shipId, year, amount }
    );
    return res.data.data;
  },
};
