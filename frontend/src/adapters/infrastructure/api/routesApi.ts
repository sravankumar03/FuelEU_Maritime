import apiClient from './axiosClient';
import type { Route, ComparisonResult } from '../../../core/domain/Route';

export const routesApi = {
  getAll: async (params?: { vesselType?: string; fuelType?: string; year?: number }) => {
    const res = await apiClient.get<{ success: boolean; data: Route[] }>('/routes', { params });
    return res.data.data;
  },

  setBaseline: async (routeId: string) => {
    const res = await apiClient.post<{ success: boolean; data: Route }>(`/routes/${routeId}/baseline`);
    return res.data.data;
  },

  getComparison: async () => {
    const res = await apiClient.get<{ success: boolean; data: ComparisonResult }>('/routes/comparison');
    return res.data.data;
  },
};
