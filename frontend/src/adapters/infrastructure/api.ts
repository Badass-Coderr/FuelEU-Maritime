export type RouteRow = {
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

// Use Vite env if available, otherwise default to localhost
const BASE = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_URL) || 'http://localhost:4000'

export async function getRoutes(): Promise<RouteRow[]> {
  const res = await fetch(`${BASE}/routes`)
  if (!res.ok) throw new Error('Failed to fetch routes')
  return res.json()
}

export async function setBaseline(routeId: string): Promise<RouteRow> {
  const res = await fetch(`${BASE}/routes/${routeId}/baseline`, { method: 'POST' })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.error || 'Failed to set baseline')
  }
  return res.json()
}

export async function getComparison(): Promise<any[]> {
  const res = await fetch(`${BASE}/routes/comparison`)
  if (!res.ok) throw new Error('Failed to fetch comparison')
  return res.json()
}
