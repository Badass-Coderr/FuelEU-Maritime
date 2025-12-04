import { useEffect, useState } from 'react'

type RouteRow = {
  id: number
  routeId: string
  vesselType: string
  fuelType: string
  year: number
  ghgIntensity: number
  fuelConsumption: number
  distance: number
  totalEmissions: number
  isBaseline: boolean
}

export default function App() {
  const [tab, setTab] = useState<'routes' | 'compare' | 'banking' | 'pooling'>('routes')
  const [routes, setRoutes] = useState<RouteRow[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // only fetch when on routes tab for now
    if (tab !== 'routes') return
    setLoading(true)
    fetch('http://localhost:4000/routes')
      .then((r) => r.json())
      .then((data) => setRoutes(data))
      .catch((err) => console.error('Failed to fetch routes', err))
      .finally(() => setLoading(false))
  }, [tab])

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
        {tab === 'routes' && (
          <div>
            <h2 className="text-lg font-medium mb-4">Routes</h2>
            {loading ? (
              <div>Loading...</div>
            ) : (
              <div className="overflow-auto">
                <table className="w-full table-auto border-collapse">
                  <thead>
                    <tr className="bg-gray-100 text-left">
                      <th className="p-2 border">routeId</th>
                      <th className="p-2 border">vesselType</th>
                      <th className="p-2 border">fuelType</th>
                      <th className="p-2 border">year</th>
                      <th className="p-2 border">ghgIntensity</th>
                      <th className="p-2 border">fuelConsumption (t)</th>
                      <th className="p-2 border">distance (km)</th>
                      <th className="p-2 border">totalEmissions (t)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {routes.map((r) => (
                      <tr key={r.id} className="odd:bg-white even:bg-gray-50">
                        <td className="p-2 border">{r.routeId}</td>
                        <td className="p-2 border">{r.vesselType}</td>
                        <td className="p-2 border">{r.fuelType}</td>
                        <td className="p-2 border">{r.year}</td>
                        <td className="p-2 border">{r.ghgIntensity}</td>
                        <td className="p-2 border">{r.fuelConsumption}</td>
                        <td className="p-2 border">{r.distance}</td>
                        <td className="p-2 border">{r.totalEmissions}</td>
                        <td className="p-2 border">
                          <button
                            className="px-2 py-1 bg-green-600 text-white rounded text-sm"
                            onClick={async () => {
                              try {
                                await fetch(`http://localhost:4000/routes/${r.routeId}/baseline`, { method: 'POST' })
                                // refresh list
                                const resp = await fetch('http://localhost:4000/routes')
                                const data = await resp.json()
                                setRoutes(data)
                              } catch (err) {
                                console.error('Failed to set baseline', err)
                                alert('Failed to set baseline: ' + (err as any).message)
                              }
                            }}
                          >
                            Set Baseline
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
        {tab === 'compare' && (
          <CompareTab />
        )}
        {tab === 'banking' && <div>Banking tab — placeholder</div>}
        {tab === 'pooling' && <div>Pooling tab — placeholder</div>}
      </main>
    </div>
  )
}

function CompareTab() {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    fetch('http://localhost:4000/routes/comparison')
      .then((r) => r.json())
      .then((data) => setRows(data))
      .catch((err) => console.error('Failed to fetch comparison', err))
      .finally(() => setLoading(false))
  }, [])

  const maxIntensity = Math.max(...rows.map((r) => r.ghgIntensity), 100)

  return (
    <div>
      <h2 className="text-lg font-medium mb-4">Compare</h2>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="space-y-4">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-2 border">routeId</th>
                <th className="p-2 border">year</th>
                <th className="p-2 border">ghgIntensity</th>
                <th className="p-2 border">% diff vs baseline</th>
                <th className="p-2 border">compliant</th>
                <th className="p-2 border">chart</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.routeId} className={`odd:bg-white even:bg-gray-50 ${r.isBaseline ? 'bg-yellow-50' : ''}`}>
                  <td className="p-2 border font-medium">{r.routeId}</td>
                  <td className="p-2 border">{r.year}</td>
                  <td className="p-2 border">{r.ghgIntensity}</td>
                  <td className="p-2 border">{r.percentDiff == null ? '—' : r.percentDiff.toFixed(2) + '%'}</td>
                  <td className="p-2 border">{r.compliant ? '✅' : '❌'}</td>
                  <td className="p-2 border">
                    <div className="h-4 bg-gray-200 rounded overflow-hidden">
                      <div
                        style={{ width: `${(r.ghgIntensity / maxIntensity) * 100}%` }}
                        className={`h-4 ${r.compliant ? 'bg-green-500' : 'bg-red-500'}`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
