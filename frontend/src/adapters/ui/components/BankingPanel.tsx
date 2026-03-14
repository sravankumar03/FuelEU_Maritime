import { useState } from 'react';
import { useBanking } from '../hooks/useBanking';

const SHIPS = ['R001', 'R002', 'R003', 'R004', 'R005'];

function fmt(n: number) {
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export function BankingPanel() {
  const [shipId, setShipId] = useState('R002');
  const [year, setYear] = useState('2024');
  const [bankAmount, setBankAmount] = useState('');
  const [applyAmount, setApplyAmount] = useState('');
  const { cb, records, totalAvailable, loading, error, lastAction, loadCB, bankSurplus, applyBanked } = useBanking();

  const handleLoad = () => loadCB(shipId, parseInt(year));

  const handleBank = async () => {
    const amt = parseFloat(bankAmount);
    if (!amt || amt <= 0) return;
    await bankSurplus(shipId, parseInt(year), amt);
    setBankAmount('');
  };

  const handleApply = async () => {
    const amt = parseFloat(applyAmount);
    if (!amt || amt <= 0) return;
    await applyBanked(shipId, parseInt(year), amt);
    setApplyAmount('');
  };

  const isSurplus = cb && cb.cbGco2eq > 0;
  const hasBank = totalAvailable > 0;

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 mb-4">Article 20 — Banking</h3>
        <p className="text-sm text-slate-500 mb-4">
          Ships with a positive compliance balance (surplus) may bank it for future use.
          Banked amounts can be applied to reduce deficits in subsequent years.
        </p>

        {/* Ship + Year selector */}
        <div className="flex gap-3 items-end flex-wrap mb-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Ship / Route</label>
            <select className="input w-36" value={shipId} onChange={e => setShipId(e.target.value)}>
              {SHIPS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Year</label>
            <select className="input w-28" value={year} onChange={e => setYear(e.target.value)}>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
            </select>
          </div>
          <button className="btn-primary" onClick={handleLoad} disabled={loading}>
            {loading ? 'Loading…' : 'Load CB'}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700 mb-4">{error}</div>
        )}

        {/* CB Display */}
        {cb && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-center">
              <div className={`text-xl font-bold font-mono ${cb.cbGco2eq >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {cb.cbGco2eq >= 0 ? '+' : ''}{fmt(cb.cbGco2eq)}
              </div>
              <div className="text-xs text-slate-500 mt-1">Compliance Balance (gCO₂eq)</div>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-center">
              <div className={`text-lg font-semibold ${isSurplus ? 'text-emerald-600' : 'text-red-600'}`}>
                {isSurplus ? '✅ Surplus' : '❌ Deficit'}
              </div>
              <div className="text-xs text-slate-500 mt-1">Status</div>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-center">
              <div className="text-xl font-bold font-mono text-blue-600">{fmt(totalAvailable)}</div>
              <div className="text-xs text-slate-500 mt-1">Banked Available</div>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-center">
              <div className="text-sm font-mono text-slate-700">{cb.actualIntensity.toFixed(4)}</div>
              <div className="text-xs text-slate-500 mt-1">Actual GHG (gCO₂e/MJ)</div>
            </div>
          </div>
        )}

        {/* Last Action KPIs */}
        {lastAction && (
          <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 mb-4">
            <p className="text-xs font-semibold text-blue-700 mb-2">Last Action Result</p>
            <div className="flex gap-6 text-sm font-mono">
              <span>CB Before: <strong>{fmt(lastAction.cbBefore)}</strong></span>
              <span>Applied: <strong className="text-blue-600">+{fmt(lastAction.applied)}</strong></span>
              <span>CB After: <strong>{fmt(lastAction.cbAfter)}</strong></span>
            </div>
          </div>
        )}

        {/* Actions */}
        {cb && (
          <div className="grid md:grid-cols-2 gap-4">
            {/* Bank */}
            <div className="rounded-lg border border-slate-200 p-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-2">Bank Surplus</h4>
              <p className="text-xs text-slate-400 mb-3">Store positive CB for future use.</p>
              <div className="flex gap-2">
                <input
                  type="number"
                  className="input flex-1"
                  placeholder="Amount (gCO₂eq)"
                  value={bankAmount}
                  onChange={e => setBankAmount(e.target.value)}
                  disabled={!isSurplus}
                />
                <button
                  className="btn-primary"
                  onClick={handleBank}
                  disabled={loading || !isSurplus || !bankAmount}
                >
                  Bank
                </button>
              </div>
              {!isSurplus && (
                <p className="text-xs text-slate-400 mt-2">Disabled — no surplus balance</p>
              )}
            </div>

            {/* Apply */}
            <div className="rounded-lg border border-slate-200 p-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-2">Apply Banked Surplus</h4>
              <p className="text-xs text-slate-400 mb-3">Apply stored balance to reduce deficit.</p>
              <div className="flex gap-2">
                <input
                  type="number"
                  className="input flex-1"
                  placeholder="Amount (gCO₂eq)"
                  value={applyAmount}
                  onChange={e => setApplyAmount(e.target.value)}
                  disabled={!hasBank}
                />
                <button
                  className="btn-primary"
                  onClick={handleApply}
                  disabled={loading || !hasBank || !applyAmount}
                >
                  Apply
                </button>
              </div>
              {!hasBank && (
                <p className="text-xs text-slate-400 mt-2">Disabled — no banked balance available</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bank Entry Records */}
      {records.length > 0 && (
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800">Bank Ledger</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  {['Entry ID', 'Year', 'Amount Banked', 'Applied', 'Available', 'Created'].map(h => (
                    <th key={h} className="th">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {records.map(r => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="td font-mono text-xs text-slate-500">{r.id.slice(0, 12)}…</td>
                    <td className="td">{r.year}</td>
                    <td className="td font-mono text-emerald-700">{fmt(r.amountGco2eq)}</td>
                    <td className="td font-mono text-slate-600">{fmt(r.appliedGco2eq)}</td>
                    <td className="td font-mono font-semibold text-blue-700">
                      {fmt(r.amountGco2eq - r.appliedGco2eq)}
                    </td>
                    <td className="td text-slate-400 text-xs">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
