import { useState } from 'react';
import { poolsApi } from '../../infrastructure/api/poolsApi';
import { complianceApi } from '../../infrastructure/api/complianceApi';
import type { Pool, AdjustedCB } from '../../../core/domain/Route';

const ALL_SHIPS = ['R001', 'R002', 'R003', 'R004', 'R005'];

function fmt(n: number) {
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

interface MemberPreview extends AdjustedCB {
  selected: boolean;
}

export function PoolingPanel() {
  const [year, setYear] = useState('2025');
  const [members, setMembers] = useState<Record<string, MemberPreview>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Pool | null>(null);

  const loadShipCB = async (shipId: string, checked: boolean) => {
    if (!checked) {
      setMembers(prev => {
        const next = { ...prev };
        delete next[shipId];
        return next;
      });
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const cb = await complianceApi.getAdjustedCB(shipId, parseInt(year));
      setMembers(prev => ({ ...prev, [shipId]: { ...cb, selected: true } }));
    } catch {
      // CB not computed yet — compute it first
      try {
        const base = await complianceApi.getCB(shipId, parseInt(year));
        setMembers(prev => ({
          ...prev,
          [shipId]: {
            shipId,
            year: parseInt(year),
            cbGco2eq: base.cbGco2eq,
            bankedAmount: 0,
            adjustedCb: base.cbGco2eq,
            selected: true,
          },
        }));
      } catch (e2) {
        setError((e2 as Error).message);
      }
    } finally {
      setLoading(false);
    }
  };

  const selectedMembers = Object.values(members).filter(m => m.selected);
  const totalAdjustedCB = selectedMembers.reduce((s, m) => s + m.adjustedCb, 0);
  const poolValid = selectedMembers.length >= 2 && totalAdjustedCB >= 0;

  const handleCreatePool = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const pool = await poolsApi.create(
        parseInt(year),
        selectedMembers.map(m => ({ shipId: m.shipId }))
      );
      setResult(pool);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 mb-1">Article 21 — Pooling</h3>
        <p className="text-sm text-slate-500 mb-5">
          Ships may form a compliance pool. The aggregate CB must be ≥ 0.
          Surplus ships cannot exit negative; deficit ships cannot exit worse.
        </p>

        {/* Year selector */}
        <div className="flex items-end gap-3 mb-5">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Pool Year</label>
            <select
              className="input w-28"
              value={year}
              onChange={e => { setYear(e.target.value); setMembers({}); setResult(null); }}
            >
              <option value="2024">2024</option>
              <option value="2025">2025</option>
            </select>
          </div>
          <p className="text-xs text-slate-400 pb-2">Select ships to add to the pool</p>
        </div>

        {/* Ship checkboxes */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
          {ALL_SHIPS.map(shipId => {
            const m = members[shipId];
            const selected = !!m?.selected;
            return (
              <label
                key={shipId}
                className={`relative flex flex-col items-center gap-1 p-3 rounded-xl border-2 cursor-pointer transition-all
                  ${selected ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={selected}
                  onChange={e => loadShipCB(shipId, e.target.checked)}
                />
                <span className="font-mono font-bold text-sm text-slate-800">{shipId}</span>
                {m && (
                  <span className={`text-xs font-mono font-semibold ${m.adjustedCb >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                    {m.adjustedCb >= 0 ? '+' : ''}{(m.adjustedCb / 1e6).toFixed(1)}M
                  </span>
                )}
                {!m && selected && <span className="text-xs text-slate-400">loading…</span>}
              </label>
            );
          })}
        </div>

        {/* Pool summary */}
        {selectedMembers.length > 0 && (
          <div className="rounded-xl border-2 border-dashed p-4 mb-5"
            style={{ borderColor: totalAdjustedCB >= 0 ? '#10b981' : '#ef4444' }}>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <p className="text-xs text-slate-500 mb-1">Pool Members: {selectedMembers.length}</p>
                <div className="flex gap-1 flex-wrap">
                  {selectedMembers.map(m => (
                    <span key={m.shipId} className="px-2 py-0.5 bg-slate-100 rounded text-xs font-mono">{m.shipId}</span>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 mb-1">Pool Sum (Adjusted CB)</p>
                <span className={`text-2xl font-bold font-mono ${totalAdjustedCB >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {totalAdjustedCB >= 0 ? '+' : ''}{(totalAdjustedCB / 1e6).toFixed(2)}M
                </span>
                <span className={`ml-2 text-sm font-semibold ${totalAdjustedCB >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {totalAdjustedCB >= 0 ? '✅ Valid' : '❌ Invalid'}
                </span>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700 mb-4">{error}</div>
        )}

        <button
          className="btn-primary"
          onClick={handleCreatePool}
          disabled={loading || !poolValid}
        >
          {loading ? 'Creating…' : 'Create Pool'}
        </button>
        {!poolValid && selectedMembers.length > 0 && totalAdjustedCB < 0 && (
          <p className="text-xs text-red-500 mt-2">Pool total CB is negative — add surplus ships or remove deficit ships</p>
        )}
        {selectedMembers.length < 2 && (
          <p className="text-xs text-slate-400 mt-2">Select at least 2 ships to form a pool</p>
        )}
      </div>

      {/* Pool Result */}
      {result && (
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-semibold text-slate-800">Pool Created ✅</h3>
            <span className="text-xs text-slate-500 font-mono">{result.poolId}</span>
          </div>
          <div className="p-4 grid grid-cols-2 gap-4 bg-emerald-50 border-b border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Total CB Before</p>
              <p className={`text-lg font-bold font-mono ${result.totalCbBefore >= 0 ? 'text-slate-700' : 'text-red-600'}`}>
                {(result.totalCbBefore / 1e6).toFixed(2)}M
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Total CB After</p>
              <p className={`text-lg font-bold font-mono ${result.totalCbAfter >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {(result.totalCbAfter / 1e6).toFixed(2)}M
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  {['Ship', 'CB Before', 'CB After', 'Change', 'Status'].map(h => (
                    <th key={h} className="th">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {result.members.map(m => {
                  const change = m.cbAfter - m.cbBefore;
                  return (
                    <tr key={m.shipId} className="hover:bg-slate-50">
                      <td className="td font-mono font-bold text-blue-700">{m.shipId}</td>
                      <td className={`td font-mono ${m.cbBefore >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                        {m.cbBefore >= 0 ? '+' : ''}{fmt(m.cbBefore)}
                      </td>
                      <td className={`td font-mono font-semibold ${m.cbAfter >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                        {m.cbAfter >= 0 ? '+' : ''}{fmt(m.cbAfter)}
                      </td>
                      <td className={`td font-mono ${change >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                        {change >= 0 ? '+' : ''}{fmt(change)}
                      </td>
                      <td className="td">
                        {m.cbAfter >= 0
                          ? <span className="badge-surplus">✅ Compliant</span>
                          : <span className="badge-deficit">❌ Deficit</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
