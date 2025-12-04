import { useState } from 'react'
import RoutesTab from './adapters/ui/RoutesTab'
import CompareTab from './adapters/ui/CompareTab'
import BankingTab from './adapters/ui/BankingTab'
import PoolsTab from './adapters/ui/PoolsTab'

export default function App() {
  const [tab, setTab] = useState<'routes' | 'compare' | 'banking' | 'pooling'>('routes')

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">Fuel EU — Compliance Dashboard (Dev)</h1>
      </header>
      <nav className="mb-4 space-x-2">
        {['routes', 'compare', 'banking', 'pooling'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t as any)}
            className={`px-3 py-1 rounded ${tab === t ? 'bg-blue-600 text-white' : 'bg-white border'}`}
          >
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </nav>
      <main className="bg-white p-4 rounded shadow">
        {tab === 'routes' && <RoutesTab />}
        {tab === 'compare' && <CompareTab />}
  {tab === 'banking' && <BankingTab />}
  {tab === 'pooling' && <PoolsTab />}
      </main>
    </div>
  )
}

