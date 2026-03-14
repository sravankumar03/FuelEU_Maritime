import { useState } from 'react';
import type { Route } from '../../../core/domain/Route';
import { VESSEL_TYPES, FUEL_TYPES } from '../../../shared/constants/targetIntensity';

interface Props {
  routes: Route[];
  loading: boolean;
  error: string | null;
  onSetBaseline: (routeId: string) => void;
  onFilterChange: (filters: { vesselType?: string; fuelType?: string; year?: number }) => void;
}

export function RoutesTable({ routes, loading, error, onSetBaseline, onFilterChange }: Props) {
  const [vesselType, setVesselType] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [year, setYear] = useState('');

  const applyFilters = () => {
    onFilterChange({
      vesselType: vesselType || undefined,
      fuelType: fuelType || undefined,
      year: year ? parseInt(year) : undefined,
    });
  };

  const clearFilters = () => {
    setVesselType(''); setFuelType(''); setYear('');
    onFilterChange({});
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Vessel Type</label>
            <select className="input w-40" value={vesselType} onChange={e => setVesselType(e.target.value)}>
              <option value="">All</option>
              {VESSEL_TYPES.map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Fuel Type</label>
            <select className="input w-36" value={fuelType} onChange={e => setFuelType(e.target.value)}>
              <option value="">All</option>
              {FUEL_TYPES.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Year</label>
            <select className="input w-28" value={year} onChange={e => setYear(e.target.value)}>
              <option value="">All</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
            </select>
          </div>
          <button className="btn-primary" onClick={applyFilters}>Apply</button>
          <button className="btn-secondary" onClick={clearFilters}>Clear</button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">{error}</div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {['Route ID', 'Vessel Type', 'Fuel Type', 'Year', 'GHG Intensity (gCO₂e/MJ)',
                  'Fuel Consumption (t)', 'Distance (km)', 'Total Emissions (t)', 'Baseline', 'Action']
                  .map(h => <th key={h} className="th">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading ? (
                <tr><td colSpan={10} className="td text-center py-8 text-slate-400">Loading routes…</td></tr>
              ) : routes.length === 0 ? (
                <tr><td colSpan={10} className="td text-center py-8 text-slate-400">No routes found</td></tr>
              ) : routes.map(route => (
                <tr key={route.id} className={route.isBaseline ? 'bg-blue-50' : 'hover:bg-slate-50'}>
                  <td className="td font-mono font-medium text-blue-700">{route.routeId}</td>
                  <td className="td">{route.vesselType}</td>
                  <td className="td">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-medium">
                      {route.fuelType}
                    </span>
                  </td>
                  <td className="td">{route.year}</td>
                  <td className="td font-mono">
                    <span className={route.ghgIntensity > 89.3368 ? 'text-red-600 font-semibold' : 'text-green-700 font-semibold'}>
                      {route.ghgIntensity.toFixed(4)}
                    </span>
                  </td>
                  <td className="td font-mono">{route.fuelConsumption.toLocaleString()}</td>
                  <td className="td font-mono">{route.distance.toLocaleString()}</td>
                  <td className="td font-mono">{route.totalEmissions.toLocaleString()}</td>
                  <td className="td">
                    {route.isBaseline
                      ? <span className="badge-compliant">Baseline</span>
                      : <span className="text-slate-400 text-xs">—</span>}
                  </td>
                  <td className="td">
                    {!route.isBaseline && (
                      <button
                        className="btn-secondary text-xs px-3 py-1"
                        onClick={() => onSetBaseline(route.routeId)}
                      >
                        Set Baseline
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-slate-400 px-1">
        Target intensity: 89.3368 gCO₂e/MJ · Values in <span className="text-red-500">red</span> exceed target
      </p>
    </div>
  );
}
