import type { ComparisonResult } from '../../../core/domain/Route';
import { ComplianceChart } from './ComplianceChart';

interface Props {
  comparison: ComparisonResult | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export function CompareTable({ comparison, loading, error, onRefresh }: Props) {
  if (loading) {
    return <div className="card p-12 text-center text-slate-400">Loading comparison data…</div>;
  }
  if (error) {
    return (
      <div className="space-y-3">
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>
        <button className="btn-secondary" onClick={onRefresh}>Retry</button>
      </div>
    );
  }
  if (!comparison) return null;

  const { baseline, comparisons, target } = comparison;
  const allRows = [
    ...(baseline ? [{ ...baseline, isBaselineRow: true }] : []),
    ...comparisons.map(c => ({ ...c, isBaselineRow: false })),
  ];

  return (
    <div className="space-y-6">
      {/* Chart */}
      <ComplianceChart baseline={baseline} comparisons={comparisons} target={target} />

      {/* Summary KPIs */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{target}</div>
          <div className="text-xs text-slate-500 mt-1">Target (gCO₂e/MJ)</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-green-600">
            {comparisons.filter(c => c.compliant).length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Compliant Routes</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-red-600">
            {comparisons.filter(c => !c.compliant).length}
          </div>
          <div className="text-xs text-slate-500 mt-1">Non-Compliant Routes</div>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">Route Details</h3>
          <button className="btn-secondary text-xs px-3 py-1" onClick={onRefresh}>↻ Refresh</button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {['Route ID', 'Vessel', 'Fuel', 'Year', 'GHG Intensity', '% vs Baseline', 'Status'].map(h => (
                  <th key={h} className="th">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {allRows.map((row) => (
                <tr key={row.routeId} className={row.isBaselineRow ? 'bg-slate-50' : 'hover:bg-slate-50'}>
                  <td className="td font-mono font-medium text-blue-700">
                    {row.routeId}
                    {row.isBaselineRow && (
                      <span className="ml-2 text-xs text-slate-500">(baseline)</span>
                    )}
                  </td>
                  <td className="td">{row.vesselType}</td>
                  <td className="td">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-medium">
                      {row.fuelType}
                    </span>
                  </td>
                  <td className="td">{row.year}</td>
                  <td className="td font-mono">
                    <span className={row.ghgIntensity > target ? 'text-red-600 font-semibold' : 'text-green-700 font-semibold'}>
                      {row.ghgIntensity.toFixed(4)}
                    </span>
                  </td>
                  <td className="td font-mono">
                    {row.percentDiff === null ? (
                      <span className="text-slate-400">—</span>
                    ) : (
                      <span className={row.percentDiff > 0 ? 'text-red-600' : 'text-green-700'}>
                        {row.percentDiff > 0 ? '+' : ''}{row.percentDiff.toFixed(2)}%
                      </span>
                    )}
                  </td>
                  <td className="td">
                    {row.isBaselineRow ? (
                      <span className="badge-compliant">Baseline</span>
                    ) : row.compliant ? (
                      <span className="badge-compliant">✅ Compliant</span>
                    ) : (
                      <span className="badge-non-compliant">❌ Non-Compliant</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {!baseline && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-sm text-amber-700">
          No baseline route set. Go to the Routes tab and click "Set Baseline" on a route.
        </div>
      )}
    </div>
  );
}
