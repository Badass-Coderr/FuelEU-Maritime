import React, { useEffect, useState } from 'react'
import { getComparison, setBaseline, getRoutes } from '../infrastructure/api'

export default function CompareTab() {
  const [rows, setRows] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  const fetchAll = async () => {
    setLoading(true)
    try {
      const data = await getComparison()
      setRows(data)
    } catch (err) {
      console.error('Failed to fetch comparison', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  const maxIntensity = rows.length ? Math.max(...rows.map((r) => r.ghgIntensity)) : 100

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
                <th className="p-2 border">baseline</th>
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
                  <td className="p-2 border text-center">
                    <input
                      type="radio"
                      name={`baseline-${r.year}`}
                      checked={!!r.isBaseline}
                      onChange={async (e) => {
                        if (e.currentTarget.checked) {
                          try {
                            await setBaseline(r.routeId)
                            // after setting baseline, refetch comparison and optionally routes
                            await fetchAll()
                          } catch (err) {
                            console.error('Failed to set baseline', err)
                            alert('Failed to set baseline: ' + (err as any).message)
                          }
                        }
                      }}
                    />
                  </td>
                  <td className="p-2 border font-medium">{r.routeId}</td>
                  <td className="p-2 border">{r.year}</td>
                  <td className="p-2 border">{r.ghgIntensity}</td>
                  <td className="p-2 border">{r.percentDiff == null ? '—' : r.percentDiff.toFixed(2) + '%'}</td>
                  <td className="p-2 border">{r.compliant ? '✅' : '❌'}</td>
                  <td className="p-2 border">
                    <div className="h-4 bg-gray-200 rounded overflow-hidden">
                      <div style={{ width: `${(r.ghgIntensity / maxIntensity) * 100}%` }} className={`h-4 ${r.compliant ? 'bg-green-500' : 'bg-red-500'}`} />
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
