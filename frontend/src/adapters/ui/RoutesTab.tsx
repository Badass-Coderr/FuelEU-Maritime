import React, { useEffect, useState } from 'react'
import { getRoutes, setBaseline, RouteRow } from '../infrastructure/api'

export default function RoutesTab() {
  const [routes, setRoutes] = useState<RouteRow[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    getRoutes()
      .then((data) => setRoutes(data))
      .catch((err) => console.error('Failed to fetch routes', err))
      .finally(() => setLoading(false))
  }, [])

  return (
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
                <th className="p-2 border">Set Baseline</th>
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
                  <td className="p-2 border text-center">
                    <input
                      type="radio"
                      name={`baseline-${r.year}`}
                      checked={!!r.isBaseline}
                      onChange={async (e) => {
                        if (e.currentTarget.checked) {
                          try {
                            await setBaseline(r.routeId)
                            const data = await getRoutes()
                            setRoutes(data)
                          } catch (err) {
                            console.error('Failed to set baseline', err)
                            alert('Failed to set baseline: ' + (err as any).message)
                          }
                        }
                      }}
                    />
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
