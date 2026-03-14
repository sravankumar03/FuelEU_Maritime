import { useState, useEffect, useCallback } from 'react';
import { routesApi } from '../../infrastructure/api/routesApi';
import type { Route } from '../../../core/domain/Route';

interface Filters {
  vesselType?: string;
  fuelType?: string;
  year?: number;
}

export function useRoutes() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({});

  const fetchRoutes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await routesApi.getAll(filters);
      setRoutes(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchRoutes(); }, [fetchRoutes]);

  const setBaseline = async (routeId: string) => {
    setError(null);
    try {
      await routesApi.setBaseline(routeId);
      await fetchRoutes();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return { routes, loading, error, filters, setFilters, setBaseline, refetch: fetchRoutes };
}
