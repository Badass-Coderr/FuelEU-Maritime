import React, { useEffect, useState, useMemo } from 'react'
import { getRoutes, setBaseline, RouteRow } from '../infrastructure/api'

export default function RoutesTab() {
  const [routes, setRoutes] = useState<RouteRow[]>([])
  const [loading, setLoading] = useState(false)
  
  // Filter states
  const [vesselTypeFilter, setVesselTypeFilter] = useState<string>('')
  const [fuelTypeFilter, setFuelTypeFilter] = useState<string>('')
  const [yearFilter, setYearFilter] = useState<string>('')

  useEffect(() => {
    setLoading(true)
    getRoutes()
      .then((data) => setRoutes(data))
      .catch((err) => console.error('Failed to fetch routes', err))
      .finally(() => setLoading(false))
  }, [])

  // Extract unique values for filters
  const vesselTypes = useMemo(() => {
    const types = [...new Set(routes.map(r => r.vesselType))]
    return types.sort()
  }, [routes])

  const fuelTypes = useMemo(() => {
    const types = [...new Set(routes.map(r => r.fuelType))]
    return types.sort()
  }, [routes])

  const years = useMemo(() => {
    const yrs = [...new Set(routes.map(r => r.year))]
    return yrs.sort((a, b) => a - b)
  }, [routes])

  // Apply filters
  const filteredRoutes = useMemo(() => {
    return routes.filter(route => {
      if (vesselTypeFilter && route.vesselType !== vesselTypeFilter) return false
      if (fuelTypeFilter && route.fuelType !== fuelTypeFilter) return false
      if (yearFilter && route.year.toString() !== yearFilter) return false
      return true
    })
  }, [routes, vesselTypeFilter, fuelTypeFilter, yearFilter])

  const clearFilters = () => {
    setVesselTypeFilter('')
    setFuelTypeFilter('')
    setYearFilter('')
  }

  return (
    <div>
      <h2 className="text-lg font-medium mb-4">Routes</h2>
      
      {/* Filters Section */}
      <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Vessel Type
            </label>
            <select
              value={vesselTypeFilter}
              onChange={(e) => setVesselTypeFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Vessel Types</option>
              {vesselTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fuel Type
            </label>
            <select
              value={fuelTypeFilter}
              onChange={(e) => setFuelTypeFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Fuel Types</option>
              {fuelTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Year
            </label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Years</option>
              {years.map(year => (
                <option key={year} value={year.toString()}>{year}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
        
        <div className="mt-2 text-sm text-gray-600">
          Showing {filteredRoutes.length} of {routes.length} routes
        </div>
      </div>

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
              {filteredRoutes.map((r) => (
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
