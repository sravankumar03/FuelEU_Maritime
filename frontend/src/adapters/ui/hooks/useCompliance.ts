import { useState } from 'react';
import { complianceApi } from '../../infrastructure/api/complianceApi';
import type { ComplianceBalance, AdjustedCB } from '../../../core/domain/Route';

export function useCompliance() {
  const [cb, setCb] = useState<ComplianceBalance | null>(null);
  const [adjustedCb, setAdjustedCb] = useState<AdjustedCB | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCB = async (shipId: string, year: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await complianceApi.getCB(shipId, year);
      setCb(data);
      return data;
    } catch (err) {
      setError((err as Error).message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const fetchAdjustedCB = async (shipId: string, year: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await complianceApi.getAdjustedCB(shipId, year);
      setAdjustedCb(data);
      return data;
    } catch (err) {
      setError((err as Error).message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { cb, adjustedCb, loading, error, fetchCB, fetchAdjustedCB };
}
