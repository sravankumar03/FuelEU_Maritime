import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ReferenceLine, ResponsiveContainer, Cell,
} from 'recharts';
import type { RouteComparison } from '../../../core/domain/Route';
import { TARGET_INTENSITY_2025 } from '../../../shared/constants/targetIntensity';

interface Props {
  baseline: RouteComparison | null;
  comparisons: RouteComparison[];
  target: number;
}

export function ComplianceChart({ baseline, comparisons, target }: Props) {
  const all = [
    ...(baseline ? [{ ...baseline, label: `${baseline.routeId} (baseline)` }] : []),
    ...comparisons.map(c => ({ ...c, label: c.routeId })),
  ];

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-800">GHG Intensity Comparison</h3>
        <span className="text-xs text-slate-500">
          Target: <span className="font-mono font-semibold text-blue-600">{TARGET_INTENSITY_2025} gCO₂e/MJ</span>
        </span>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={all} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} />
          <YAxis
            domain={[85, 96]}
            tick={{ fontSize: 11 }}
            label={{ value: 'gCO₂e/MJ', angle: -90, position: 'insideLeft', offset: 10, fontSize: 11 }}
          />
          <Tooltip
            formatter={(val: number) => [`${val.toFixed(4)} gCO₂e/MJ`, 'GHG Intensity']}
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <ReferenceLine
            y={target}
            stroke="#2563eb"
            strokeDasharray="6 3"
            label={{ value: `Target ${target}`, position: 'right', fontSize: 10, fill: '#2563eb' }}
          />
          <Bar dataKey="ghgIntensity" name="GHG Intensity" radius={[4, 4, 0, 0]}>
            {all.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.isBaseline ? '#94a3b8' : entry.compliant ? '#10b981' : '#ef4444'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex gap-4 mt-2 text-xs text-slate-500">
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-slate-400 inline-block" /> Baseline</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" /> Compliant</span>
        <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-red-500 inline-block" /> Non-compliant</span>
      </div>
    </div>
  );
}
