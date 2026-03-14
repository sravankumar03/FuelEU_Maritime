import { useState } from 'react';
import { bankingApi } from '../../infrastructure/api/bankingApi';
import { complianceApi } from '../../infrastructure/api/complianceApi';
import type { ComplianceBalance, BankRecord } from '../../../core/domain/Route';

export function useBanking() {
  const [cb, setCb] = useState<ComplianceBalance | null>(null);
  const [records, setRecords] = useState<BankRecord[]>([]);
  const [totalAvailable, setTotalAvailable] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastAction, setLastAction] = useState<Record<string, number> | null>(null);

  const loadCB = async (shipId: string, year: number) => {
    setLoading(true);
    setError(null);
    try {
      const [cbData, bankData] = await Promise.all([
        complianceApi.getCB(shipId, year),
        bankingApi.getRecords(shipId, year),
      ]);
      setCb(cbData);
      setRecords(bankData.entries);
      setTotalAvailable(bankData.totalAvailable);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const bankSurplus = async (shipId: string, year: number, amount: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await bankingApi.bank(shipId, year, amount);
      setLastAction({ cbBefore: cb?.cbGco2eq ?? 0, applied: amount, cbAfter: (cb?.cbGco2eq ?? 0) });
      await loadCB(shipId, year);
      return result;
    } catch (err) {
      setError((err as Error).message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const applyBanked = async (shipId: string, year: number, amount: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await bankingApi.apply(shipId, year, amount);
      if (result.cbBefore !== undefined && result.cbAfter !== undefined) {
        setLastAction({ cbBefore: result.cbBefore, applied: result.applied ?? 0, cbAfter: result.cbAfter });
      }
      await loadCB(shipId, year);
      return result;
    } catch (err) {
      setError((err as Error).message);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { cb, records, totalAvailable, loading, error, lastAction, loadCB, bankSurplus, applyBanked };
}
