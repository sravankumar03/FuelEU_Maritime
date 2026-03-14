import apiClient from './axiosClient';
import type { Pool, AdjustedCB } from '../../../core/domain/Route';

export const poolsApi = {
  create: async (year: number, members: { shipId: string }[]) => {
    const res = await apiClient.post<{ success: boolean; data: Pool }>(
      '/pools', { year, members }
    );
    return res.data.data;
  },

  getAdjustedCBForShip: async (shipId: string, year: number) => {
    const res = await apiClient.get<{ success: boolean; data: AdjustedCB }>(
      '/compliance/adjusted-cb', { params: { shipId, year } }
    );
    return res.data.data;
  },
};
