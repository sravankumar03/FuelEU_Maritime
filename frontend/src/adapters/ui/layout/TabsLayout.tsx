import { useState } from 'react';

interface Tab {
  id: string;
  label: string;
  icon: string;
}

const TABS: Tab[] = [
  { id: 'routes',  label: 'Routes',  icon: '🗺️' },
  { id: 'compare', label: 'Compare', icon: '📊' },
  { id: 'banking', label: 'Banking', icon: '🏦' },
  { id: 'pooling', label: 'Pooling', icon: '🔗' },
];

interface Props {
  children: (activeTab: string) => React.ReactNode;
}

export function TabsLayout({ children }: Props) {
  const [active, setActive] = useState('routes');

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🚢</span>
              <div>
                <h1 className="text-lg font-bold text-slate-900 leading-tight">FuelEU Maritime</h1>
                <p className="text-xs text-slate-500 leading-tight">Compliance Dashboard</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
              <span>Target: 89.3368 gCO₂e/MJ (2025)</span>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-1 -mb-px" aria-label="Tabs">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActive(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap
                  ${active === tab.id
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children(active)}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12 py-4">
        <div className="max-w-7xl mx-auto px-8 flex items-center justify-between text-xs text-slate-400">
          <span>FuelEU Maritime Regulation (EU) 2023/1805</span>
          <span>Articles 20–21 · Annex IV</span>
        </div>
      </footer>
    </div>
  );
}
