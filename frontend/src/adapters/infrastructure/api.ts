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

export type BankRecord = {
  id: number
  routeId: string
  year: number
  amount: number
  createdAt: string
  applied?: boolean
  appliedTo?: string | null
}

export async function getBanking(): Promise<BankRecord[]> {
  const res = await fetch(`${BASE}/banking`)
  if (!res.ok) throw new Error('Failed to fetch banking')
  return res.json()
}

export async function getComplianceCB(year?: number): Promise<{ cb_before: number; applied: number; cb_after: number }> {
  const url = `${BASE}/compliance/cb${year ? `?year=${year}` : ''}`
  const res = await fetch(url)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.error || 'Failed to fetch compliance CB')
  }
  return res.json()
}

export type AdjustedRow = { routeId: string; cb_before: number }

export async function getAdjustedCB(year?: number): Promise<AdjustedRow[]> {
  const url = `${BASE}/compliance/adjusted-cb${year ? `?year=${year}` : ''}`
  const res = await fetch(url)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.error || 'Failed to fetch adjusted CB')
  }
  return res.json()
}

export type PoolCreateResult = {
  id: number
  year: number
  members: { routeId: string; cb_before: number; cb_after: number }[]
  poolSum: number
}

export async function createPool(year: number, members: string[]): Promise<PoolCreateResult> {
  const res = await fetch(`${BASE}/pools`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ year, members }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.error || 'Failed to create pool')
  }
  return res.json()
}

export async function bankCredits(routeId: string, amount: number): Promise<BankRecord> {
  // Use /banking/bank to bank positive CB for a year; include routeId when provided
  const payload: any = { amount }
  if (routeId) payload.routeId = routeId
  const res = await fetch(`${BASE}/banking/bank`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.error || 'Failed to bank credits')
  }
  return res.json()
}

export async function applyBank(bankId: number, targetRouteId: string): Promise<BankRecord> {
  const res = await fetch(`${BASE}/banking/apply`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bankId, targetRouteId }),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.error || 'Failed to apply bank')
  }
  return res.json()
}
