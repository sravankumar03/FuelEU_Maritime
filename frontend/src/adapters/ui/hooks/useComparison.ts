import { useState, useEffect } from 'react';
import { routesApi } from '../../infrastructure/api/routesApi';
import type { ComparisonResult } from '../../../core/domain/Route';

export function useComparison() {
  const [comparison, setComparison] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetch = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await routesApi.getComparison();
      setComparison(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  return { comparison, loading, error, refetch: fetch };
}
