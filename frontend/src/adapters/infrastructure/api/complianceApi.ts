import apiClient from './axiosClient';
import type { ComplianceBalance, AdjustedCB } from '../../../core/domain/Route';

export const complianceApi = {
  getCB: async (shipId: string, year: number) => {
    const res = await apiClient.get<{ success: boolean; data: ComplianceBalance }>(
      '/compliance/cb', { params: { shipId, year } }
    );
    return res.data.data;
  },

  getAdjustedCB: async (shipId: string, year: number) => {
    const res = await apiClient.get<{ success: boolean; data: AdjustedCB }>(
      '/compliance/adjusted-cb', { params: { shipId, year } }
    );
    return res.data.data;
  },
};
